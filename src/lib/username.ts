import { like } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

const MAP: Record<string, string> = { æ: "a", ø: "o", å: "a", é: "e", è: "e", ê: "e", ë: "e", ä: "a", ö: "o", ü: "u", á: "a", à: "a" };

/** «Kari Nordmann» → «KN». Ett ord gir første og siste bokstav, uten bokstaver gir «KI». */
export function initialsFromName(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((w) =>
      w
        .toLowerCase()
        .split("")
        .map((c) => MAP[c] ?? c)
        .join("")
        .replace(/[^a-z]/g, ""),
    )
    .filter(Boolean);
  if (!words.length) return "KI";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : words[0][words[0].length - 1];
  return (first + last).toUpperCase();
}

export const USERNAME_RE = /^[A-Z]{2}-\d{3,}$/;

/** Neste ledige brukernavn for initialene, f.eks. «KN-004». */
export async function nextUsername(name: string): Promise<string> {
  const prefix = initialsFromName(name);
  const rows = await db.select({ u: users.username }).from(users).where(like(users.username, `${prefix}-%`));
  const max = rows.reduce((m, r) => Math.max(m, Number(r.u?.split("-")[1] ?? 0) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}

/** Kjører fn med et nytt brukernavn og prøver igjen hvis to registrerer seg samtidig. */
export async function withUniqueUsername<T>(name: string, fn: (username: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const username = await nextUsername(name);
    try {
      return await fn(username);
    } catch (err) {
      const code = (err as { code?: string; cause?: { code?: string } }).cause?.code ?? (err as { code?: string }).code;
      if (code !== "23505" || attempt >= 5) throw err;
    }
  }
}
