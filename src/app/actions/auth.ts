"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { hashPassword, verifyPassword, DUMMY_HASH } from "@/lib/auth/password";
import { consumeEmailToken, createEmailToken, createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import { TERMS_VERSION } from "@/lib/guidelines";
import { mailEnabled, sendMail } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { clientInfo } from "@/lib/request";
import { adminEmails, site } from "@/lib/site";
import { withUniqueUsername } from "@/lib/username";
import { formValues, loginSchema, passwordSchema, registerSchema, toFieldErrors, type FormState } from "@/lib/validation";

function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

async function sendVerification(userId: string, email: string, name: string) {
  if (!mailEnabled()) return;
  const token = await createEmailToken(userId, "verify", 48);
  await sendMail(
    email,
    `Bekreft e-postadressen din – ${site.name}`,
    `Hei ${name}!\n\nBekreft e-postadressen din for å kunne sende inn prosjekter:\n${site.url}/bekreft-epost/${token}\n\nLenken gjelder i 48 timer. Har du ikke opprettet en bruker, kan du se bort fra denne e-posten.`,
  );
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  if (formData.get("nettsted")) return { message: "Kunne ikke opprette bruker.", values };

  const { ipHash } = await clientInfo();
  if (!(await rateLimit(`register:${ipHash}`, 5, 3600))) {
    return { message: "For mange forsøk. Prøv igjen om en time.", values };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    terms: formData.getAll("terms").map(String),
  });
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), values };

  const { name, email, password } = parsed.data;
  const existing = await db.query.users.findFirst({ where: eq(users.email, email), columns: { id: true } });
  if (existing) {
    return { errors: { email: "Det finnes allerede en bruker med denne e-postadressen. Prøv å logge inn." }, values };
  }

  const passwordHash = await hashPassword(password);
  const [user] = await withUniqueUsername(name, (username) =>
    db
      .insert(users)
      .values({
        name,
        username,
        email,
        passwordHash,
        role: adminEmails().includes(email) ? "admin" : "user",
        termsVersion: TERMS_VERSION,
        termsAcceptedAt: new Date(),
      })
      .returning({ id: users.id }),
  );

  await sendVerification(user.id, email, name);
  await createSession(user.id);
  redirect(safeNext(formData.get("neste"), "/mine-prosjekter?velkommen=1"));
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), values };
  const { email, password } = parsed.data;

  const { ipHash } = await clientInfo();
  const allowed = (await rateLimit(`login-ip:${ipHash}`, 25, 900)) && (await rateLimit(`login-email:${email}`, 8, 900));
  if (!allowed) return { message: "For mange innloggingsforsøk. Vent et kvarter og prøv igjen.", values };

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { message: "Feil e-postadresse eller passord.", values };
  if (user.status !== "active") return { message: "Brukeren er sperret. Ta kontakt hvis du mener dette er feil.", values };

  const shouldBeAdmin = adminEmails().includes(user.email);
  if (shouldBeAdmin && user.role !== "admin") {
    await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));
  }

  await createSession(user.id);
  redirect(safeNext(formData.get("neste"), shouldBeAdmin || user.role === "admin" ? "/admin" : "/mine-prosjekter"));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function requestPasswordResetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const generic: FormState = {
    ok: true,
    message: "Hvis e-postadressen finnes hos oss, har vi sendt en lenke for å lage nytt passord.",
  };
  if (!email) return { errors: { email: "Skriv inn e-postadressen din" } };
  const { ipHash } = await clientInfo();
  if (!(await rateLimit(`reset-ip:${ipHash}`, 5, 3600)) || !(await rateLimit(`reset:${email}`, 3, 3600))) return generic;

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (user && user.status === "active" && mailEnabled()) {
    const token = await createEmailToken(user.id, "reset", 1);
    await sendMail(
      user.email,
      `Nytt passord – ${site.name}`,
      `Hei ${user.name}!\n\nLag nytt passord her:\n${site.url}/tilbakestill-passord/${token}\n\nLenken gjelder i én time. Har du ikke bedt om dette, kan du se bort fra e-posten.`,
    );
  }
  return generic;
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const parsed = passwordSchema.safeParse(formData.get("password"));
  if (!parsed.success) return { errors: { password: parsed.error.issues[0]?.message ?? "Ugyldig passord" } };
  const userId = await consumeEmailToken(token, "reset");
  if (!userId) return { message: "Lenken er ugyldig eller utløpt. Be om en ny." };
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data), emailVerifiedAt: new Date() })
    .where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await createSession(userId);
  redirect("/mine-prosjekter?passord=1");
}

export async function resendVerificationAction() {
  const user = await getCurrentUser();
  if (!user || user.emailVerifiedAt) redirect("/mine-prosjekter");
  if (await rateLimit(`verify-mail:${user.id}`, 3, 3600)) {
    await sendVerification(user.id, user.email, user.name);
  }
  redirect("/mine-prosjekter?bekreftelse=sendt");
}
