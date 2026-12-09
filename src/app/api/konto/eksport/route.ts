import { eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { declarations, messages, projects, reports, users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

/** Innsyn og dataportabilitet (GDPR art. 15 og 20). Passord-hash og interne felt utelates. */
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  const user = await db.query.users.findFirst({
    where: eq(users.id, me.id),
    columns: { passwordHash: false },
  });
  const myProjects = await db.query.projects.findMany({ where: eq(projects.ownerId, me.id) });
  const myDeclarations = await db.query.declarations.findMany({ where: eq(declarations.userId, me.id), columns: { ipHash: false } });
  const myMessages = await db.query.messages.findMany({
    where: or(eq(messages.senderId, me.id), eq(messages.recipientId, me.id)),
  });
  const myReports = await db.query.reports.findMany({ where: eq(reports.reporterId, me.id), columns: { ipHash: false } });
  const body = JSON.stringify(
    { eksportert: new Date().toISOString(), bruker: user, prosjekter: myProjects, erklaeringer: myDeclarations, rapporter: myReports, meldinger: myMessages },
    null,
    2,
  );
  return new NextResponse(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="kistartsiden-mine-data.json"`,
      "cache-control": "no-store",
    },
  });
}
