import { and, desc, eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { projects, users } from "@/lib/db/schema";

const cardColumns = {
  id: projects.id,
  slug: projects.slug,
  title: projects.title,
  tagline: projects.tagline,
  category: projects.category,
  url: projects.url,
  screenshotAt: projects.screenshotAt,
  publishedAt: projects.publishedAt,
};

export async function listPublished(opts: { q?: string; category?: string; limit?: number; offset?: number } = {}) {
  const filters = [eq(projects.status, "published")];
  if (opts.category) filters.push(eq(projects.category, opts.category));
  if (opts.q) {
    const term = `%${opts.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    filters.push(
      or(
        ilike(projects.title, term),
        ilike(projects.tagline, term),
        ilike(projects.description, term),
        ilike(projects.aiTools, term),
        sql`array_to_string(${projects.tags}, ' ') ilike ${term}`,
      )!,
    );
  }
  return db
    .select(cardColumns)
    .from(projects)
    .where(and(...filters))
    .orderBy(desc(projects.publishedAt))
    .limit(opts.limit ?? 48)
    .offset(opts.offset ?? 0);
}

export async function countPublished() {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(projects).where(eq(projects.status, "published"));
  return row?.n ?? 0;
}

export async function getPublishedBySlug(slug: string) {
  const rows = await db
    .select({ project: projects, ownerUsername: users.username })
    .from(projects)
    .innerJoin(users, eq(users.id, projects.ownerId))
    .where(and(eq(projects.slug, slug), eq(projects.status, "published"), eq(users.status, "active")))
    .limit(1);
  return rows[0] ?? null;
}
