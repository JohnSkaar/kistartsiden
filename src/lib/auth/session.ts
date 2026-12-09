import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";

import { db } from "@/lib/db";
import { emailTokens, sessions, users, type User } from "@/lib/db/schema";
import { withUniqueUsername } from "@/lib/username";

export const SESSION_COOKIE = "ks_session";
const SESSION_DAYS = 30;
const RENEW_WHEN_DAYS_LEFT = 15;

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function newToken() {
  return randomBytes(32).toString("base64url");
}

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export type SessionUser = Pick<User, "id" | "email" | "name" | "role" | "status" | "emailVerifiedAt" | "createdAt"> & { username: string };

/** Gjeldende bruker for denne forespørselen (dedupliseres med React cache). */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = sha256(token);
  const rows = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      id: users.id,
      email: users.email,
      name: users.name,
      username: users.username,
      role: users.role,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
      createdAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row || row.status !== "active") return null;

  // Glidende fornyelse: forleng sesjonen i databasen når den nærmer seg utløp.
  if (row.expiresAt.getTime() - Date.now() < RENEW_WHEN_DAYS_LEFT * 86_400_000) {
    await db
      .update(sessions)
      .set({ expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000) })
      .where(eq(sessions.id, id));
  }
  // Sikkerhetsnett: brukere uten brukernavn får et nå.
  let username = row.username;
  if (!username) {
    username = await withUniqueUsername(row.name, async (u) => {
      await db.update(users).set({ username: u }).where(eq(users.id, row.id));
      return u;
    });
  }
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    username,
    role: row.role,
    status: row.status,
    emailVerifiedAt: row.emailVerifiedAt,
    createdAt: row.createdAt,
  };
});

export async function createEmailToken(userId: string, purpose: "verify" | "reset", hours: number) {
  const token = newToken();
  await db.insert(emailTokens).values({
    id: sha256(token),
    userId,
    purpose,
    expiresAt: new Date(Date.now() + hours * 3_600_000),
  });
  return token;
}

/** Bruker et engangstoken. Returnerer bruker-id hvis tokenet var gyldig. */
export async function consumeEmailToken(token: string, purpose: "verify" | "reset") {
  const id = sha256(token);
  const [row] = await db
    .update(emailTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(emailTokens.id, id),
        eq(emailTokens.purpose, purpose),
        gt(emailTokens.expiresAt, new Date()),
        isNull(emailTokens.usedAt),
      ),
    )
    .returning({ userId: emailTokens.userId });
  return row?.userId ?? null;
}
