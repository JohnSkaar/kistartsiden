import { and, eq, gt, lt, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";

/**
 * Enkel databasebasert hastighetsbegrensning som virker på tvers av serverless-instanser.
 * Returnerer true hvis handlingen er tillatt, og registrerer den i så fall.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const since = new Date(Date.now() - windowSeconds * 1000);
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(rateLimits)
    .where(and(eq(rateLimits.key, key), gt(rateLimits.createdAt, since)));
  if ((row?.n ?? 0) >= limit) return false;
  await db.insert(rateLimits).values({ key });
  // Rydd opp i gamle rader en gang iblant.
  if (Math.random() < 0.02) {
    await db.delete(rateLimits).where(lt(rateLimits.createdAt, new Date(Date.now() - 2 * 86_400_000)));
  }
  return true;
}
