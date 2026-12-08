import { adminEmails, site } from "@/lib/site";

/** E-post sendes via Resend når RESEND_API_KEY og MAIL_FROM er satt. Ellers logges den bare. */
export function mailEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendMail(to: string | string[], subject: string, text: string): Promise<boolean> {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!recipients.length) return false;
  if (!mailEnabled()) {
    console.info(`[e-post ikke konfigurert] Til: ${recipients.join(", ")} | ${subject}\n${text}`);
    return false;
  }
  const html = `<div style="font-family:system-ui,sans-serif;line-height:1.55;max-width:560px">${escapeHtml(text)
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
    .join("")}<p style="color:#667">— ${escapeHtml(site.name)}</p></div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: recipients, subject, text, html }),
    });
    if (!res.ok) console.error("E-post feilet", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("E-post feilet", err);
    return false;
  }
}

export async function notifyAdmins(subject: string, text: string) {
  const to = process.env.MODERATION_NOTIFY_EMAILS
    ? process.env.MODERATION_NOTIFY_EMAILS.split(",").map((s) => s.trim())
    : adminEmails();
  return sendMail(to, `[${site.name}] ${subject}`, text);
}
