"use server";

import { and, eq, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE, getCurrentUser, sha256 } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import { passwordSchema, type FormState } from "@/lib/validation";

export async function updateNameAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 80) return { errors: { name: "Navnet må ha 2–80 tegn" } };
  await db.update(users).set({ name }).where(eq(users.id, user.id));
  return { ok: true, message: "Navnet er oppdatert." };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id) });
  if (!row || !(await verifyPassword(String(formData.get("current") ?? ""), row.passwordHash))) {
    return { errors: { current: "Nåværende passord er feil" } };
  }
  const parsed = passwordSchema.safeParse(formData.get("password"));
  if (!parsed.success) return { errors: { password: parsed.error.issues[0]?.message ?? "Ugyldig passord" } };
  await db.update(users).set({ passwordHash: await hashPassword(parsed.data) }).where(eq(users.id, user.id));

  // Logg ut alle andre enheter.
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.id, sha256(token))));
  return { ok: true, message: "Passordet er endret. Andre enheter er logget ut." };
}

export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const row = await db.query.users.findFirst({ where: eq(users.id, user.id) });
  if (!row || !(await verifyPassword(String(formData.get("password") ?? ""), row.passwordHash))) {
    return { errors: { password: "Passordet er feil" } };
  }
  if (formData.get("bekreft") !== "ja") return { errors: { bekreft: "Bekreft at du vil slette brukeren" } };
  // Prosjekter, erklæringer og sesjoner slettes via ON DELETE CASCADE.
  await db.delete(users).where(eq(users.id, user.id));
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/?slettet=1");
}
