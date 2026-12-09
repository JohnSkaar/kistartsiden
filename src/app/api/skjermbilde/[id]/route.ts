import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { projects, projectScreenshots } from "@/lib/db/schema";

/** Serverer skjermbildet. Offentlig bare for publiserte prosjekter; eier og moderator ser alltid sitt. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse(null, { status: 404 });
  const [row] = await db
    .select({ image: projectScreenshots.image, contentType: projectScreenshots.contentType, status: projects.status, ownerId: projects.ownerId })
    .from(projectScreenshots)
    .innerJoin(projects, eq(projects.id, projectScreenshots.projectId))
    .where(and(eq(projectScreenshots.projectId, id)))
    .limit(1);
  if (!row) return new NextResponse(null, { status: 404 });

  const isPublic = row.status === "published";
  if (!isPublic) {
    const me = await getCurrentUser();
    if (!me || (me.id !== row.ownerId && me.role !== "admin")) return new NextResponse(null, { status: 404 });
  }
  return new NextResponse(new Uint8Array(row.image), {
    headers: {
      "content-type": row.contentType,
      "cache-control": isPublic ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" : "private, no-store",
    },
  });
}
