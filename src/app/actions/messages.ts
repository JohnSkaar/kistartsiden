"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { messages, users } from "@/lib/db/schema";
import { notifyAdmins, sendMail } from "@/lib/mail";
import { findMemberByUsername } from "@/lib/messages";
import { findCardNumbers, findNationalIds } from "@/lib/moderation/patterns";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import type { FormState } from "@/lib/validation";

export async function sendMessageAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await getCurrentUser();
  const toName = String(formData.get("to") ?? "");
  if (!me) redirect(`/registrer?neste=${encodeURIComponent(`/meldinger/${toName}`)}`);

  const body = String(formData.get("body") ?? "").trim();
  const values = { body };
  if (body.length < 2) return { errors: { body: "Skriv en melding" }, values };
  if (body.length > 2000) return { errors: { body: "Meldingen kan ha maks 2000 tegn" }, values };
  if (findNationalIds(body).length || findCardNumbers(body).length) {
    return { errors: { body: "Meldingen ser ut til å inneholde fødselsnummer eller kortnummer. Fjern det før du sender." }, values };
  }

  const to = await findMemberByUsername(toName);
  if (!to) return { message: "Fant ikke medlemmet.", values };
  if (to.id === me.id) return { message: "Du kan ikke sende melding til deg selv.", values };

  const allowed = (await rateLimit(`msg-hour:${me.id}`, 20, 3600)) && (await rateLimit(`msg-day:${me.id}`, 100, 86_400));
  if (!allowed) return { message: "Du har sendt mange meldinger. Vent litt før du sender flere.", values };

  const projectId = String(formData.get("projectId") ?? "") || null;
  await db.insert(messages).values({ senderId: me.id, recipientId: to.id, body, projectId });

  // Varsle mottakeren på e-post (maks én gang i halvtimen per avsender). E-postadresser deles aldri.
  after(async () => {
    if (!(await rateLimit(`msg-mail:${to.id}:${me.id}`, 1, 1800))) return;
    const recipient = await db.query.users.findFirst({ where: eq(users.id, to.id), columns: { email: true } });
    if (recipient) {
      await sendMail(
        recipient.email,
        `Ny melding fra ${me.username} – ${site.name}`,
        `Du har fått en ny melding fra ${me.username} på ${site.name}.\n\nLes og svar her: ${site.url}/meldinger/${me.username}\n\nAvsenderen ser ikke e-postadressen din.`,
      );
    }
  });
  revalidatePath("/", "layout"); // oppdaterer ulest-merket i toppen
  redirect(`/meldinger/${to.username}?sendt=1`);
}

export async function reportMessageAction(formData: FormData) {
  const me = await getCurrentUser();
  if (!me) redirect("/logg-inn");
  const id = String(formData.get("messageId") ?? "");
  const msg = await db.query.messages.findFirst({ where: and(eq(messages.id, id), eq(messages.recipientId, me.id)) });
  if (!msg) redirect("/meldinger");
  const sender = await db.query.users.findFirst({ where: eq(users.id, msg.senderId), columns: { username: true, email: true } });
  if (!msg.reportedAt) {
    await db.update(messages).set({ reportedAt: new Date() }).where(eq(messages.id, msg.id));
    after(() =>
      notifyAdmins(
        `Rapportert melding fra ${sender?.username}`,
        `${me.username} har rapportert en melding fra ${sender?.username} (${sender?.email}).\n\nMelding:\n«${msg.body}»\n\nAvsenderen kan sperres under ${site.url}/admin/brukere`,
      ),
    );
  }
  redirect(`/meldinger/${sender?.username ?? ""}?rapportert=1`);
}
