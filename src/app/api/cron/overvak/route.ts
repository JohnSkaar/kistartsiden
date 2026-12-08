import { and, asc, eq, isNull, lt, or } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { moderateProject, type ModerationResult } from "@/lib/moderation/pipeline";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Overvåking. Kalles av Vercel Cron (se vercel.json) med «Authorization: Bearer $CRON_SECRET».
 * 1. Fullfører kontroller som ble hengende (status «scanning» i mer enn 5 minutter).
 * 2. Kontrollerer publiserte sider som ikke er sjekket på RESCAN_HOURS timer (standard 24).
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Ikke autorisert" }, { status: 401 });
  }

  const started = Date.now();
  const stuck = await db.query.projects.findMany({
    where: and(eq(projects.status, "scanning"), lt(projects.updatedAt, new Date(Date.now() - 5 * 60_000))),
    columns: { id: true },
    limit: 10,
  });

  const hours = Number(process.env.RESCAN_HOURS ?? 24);
  const due = await db.query.projects.findMany({
    where: and(
      eq(projects.status, "published"),
      or(isNull(projects.pageCheckedAt), lt(projects.pageCheckedAt, new Date(Date.now() - hours * 3_600_000))),
    ),
    orderBy: asc(projects.pageCheckedAt),
    columns: { id: true },
    limit: Number(process.env.RESCAN_BATCH ?? 20),
  });

  const results: (ModerationResult | null)[] = [];
  const queue: [string, "ny" | "overvaking"][] = [...stuck.map((p) => [p.id, "ny"] as [string, "ny"]), ...due.map((p) => [p.id, "overvaking"] as [string, "overvaking"])];
  // Fem om gangen, og stopp i god tid før tidsgrensen.
  for (let i = 0; i < queue.length && Date.now() - started < 45_000; i += 5) {
    const batch = queue.slice(i, i + 5);
    results.push(...(await Promise.all(batch.map(([id, reason]) => moderateProject(id, reason).catch(() => null)))));
  }

  const summary = {
    kontrollert: results.filter(Boolean).length,
    fullfortHengende: stuck.length,
    uendret: results.filter((r) => r?.skipped === "uendret").length,
    publisert: results.filter((r) => r?.changed && r.toStatus === "published").length,
    holdtTilbake: results.filter((r) => r?.changed && r.toStatus === "pending_review").length,
    ms: Date.now() - started,
  };
  console.info("Overvåking", summary);
  return NextResponse.json(summary);
}
