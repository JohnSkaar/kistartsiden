import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { moderationEvents, projects, users, type ModerationFlag, type Project } from "@/lib/db/schema";
import { notifyAdmins, sendMail } from "@/lib/mail";
import { refreshScreenshot } from "@/lib/screenshot";
import { site } from "@/lib/site";

import { aiReview } from "./ai";
import { scanPage } from "./page-scan";
import { dedupe, riskScore, screenProjectText, shouldHold } from "./rules";
import { screenUrl } from "./url";

export type ModerationReason = "ny" | "endret" | "overvaking" | "manuell" | "gjenpublisering";

export type ModerationResult = {
  projectId: string;
  fromStatus: Project["status"];
  toStatus: Project["status"];
  changed: boolean;
  flags: ModerationFlag[];
  skipped?: string;
};

function moderationMode() {
  return process.env.MODERATION_MODE === "strict" ? "strict" : "auto";
}

/**
 * Hele modereringen av ett prosjekt:
 * 1. regelkontroll av teksten brukeren skrev
 * 2. kontroll av lenkene
 * 3. henting og kontroll av den lenkede siden
 * 4. valgfri KI-vurdering (Claude)
 * 5. beslutning: publiser, eller hold tilbake for manuell vurdering
 *
 * Ved overvåking av publiserte prosjekter hoppes KI-vurderingen over hvis siden er uendret.
 */
export async function moderateProject(projectId: string, reason: ModerationReason): Promise<ModerationResult | null> {
  const project = await db.query.projects.findFirst({ where: eq(projects.id, projectId) });
  if (!project) return null;

  const textFlags = screenProjectText(project);
  const urlFlags = [...screenUrl(project.url), ...(project.repoUrl ? screenUrl(project.repoUrl, "Kodelenke") : [])];
  const page = await scanPage(project.url);
  const now = new Date();

  // Overvåking: uendret side og uendret tekst trenger ingen ny vurdering.
  if (reason === "overvaking" && page.ok && page.hash && page.hash === project.pageHash) {
    await db.update(projects).set({ pageCheckedAt: now, lastScanAt: now }).where(eq(projects.id, project.id));
    if (!project.screenshotAt) await refreshScreenshot(project.id, page.finalUrl ?? project.url);
    return { projectId, fromStatus: project.status, toStatus: project.status, changed: false, flags: project.flags, skipped: "uendret" };
  }

  const pageFlags: ModerationFlag[] = [...page.flags];
  if (!page.ok) {
    pageFlags.push({
      code: "side-utilgjengelig",
      // En ny side som ikke kan kontrolleres, publiseres ikke automatisk. En publisert side som er nede, beholdes.
      severity: reason === "overvaking" ? "info" : "review",
      label: "Den lenkede siden kunne ikke hentes og kontrolleres",
      evidence: page.error,
      source: "nettside",
    });
  } else if (reason === "overvaking" && project.pageHash && page.hash !== project.pageHash) {
    pageFlags.push({ code: "side-endret", severity: "info", label: "Innholdet på den lenkede siden er endret siden forrige kontroll", source: "nettside" });
  }

  const ai = await aiReview({
    title: project.title,
    tagline: project.tagline,
    description: project.description,
    aiTools: project.aiTools,
    dataSources: project.dataSources,
    url: project.url,
    personalData: project.personalData,
    riskArea: project.riskArea,
    pageTitle: page.title,
    pageText: page.text,
  });

  const flags = dedupe([...textFlags, ...urlFlags, ...pageFlags, ...ai.flags]);
  const suspicious = shouldHold(flags);

  let toStatus: Project["status"] = project.status;
  let action = "kontroll";
  if (project.status === "scanning") {
    const hold = suspicious || project.requiresManualReview || (moderationMode() === "strict" && reason !== "overvaking");
    toStatus = hold ? "pending_review" : "published";
    action = hold ? "holdt-tilbake" : "auto-publisert";
  } else if (project.status === "published" && suspicious) {
    toStatus = "pending_review";
    action = "avpublisert-ved-overvaking";
  } else if (project.status === "published") {
    action = "overvaking-ok";
  }

  await db
    .update(projects)
    .set({
      flags,
      riskScore: riskScore(flags),
      aiVerdict: ai.verdict ?? project.aiVerdict,
      pageTitle: page.title?.slice(0, 300) ?? project.pageTitle,
      pageHash: page.hash ?? project.pageHash,
      pageCheckedAt: page.ok ? now : project.pageCheckedAt,
      lastScanAt: now,
      status: toStatus,
      publishedAt: toStatus === "published" && !project.publishedAt ? now : project.publishedAt,
      requiresManualReview: toStatus === "pending_review" ? true : project.requiresManualReview,
    })
    .where(eq(projects.id, project.id));

  await db.insert(moderationEvents).values({
    projectId: project.id,
    actor: "system",
    action,
    fromStatus: project.status,
    toStatus,
    reason: `Automatisk kontroll (${reason})`,
    details: {
      flags,
      side: { ok: page.ok, status: page.status, endeligUrl: page.finalUrl, feil: page.error },
      ki: ai.verdict,
    },
  });

  // Nytt «glimt» av siden når den er ny, endret, eller mangler bilde.
  if (page.ok && (reason !== "overvaking" || page.hash !== project.pageHash || !project.screenshotAt)) {
    await refreshScreenshot(project.id, page.finalUrl ?? project.url);
  }

  const changed = toStatus !== project.status;
  if (changed && toStatus === "pending_review") await notifyHeld(project, flags, reason);
  if (changed && toStatus === "published") await notifyPublished(project);

  return { projectId, fromStatus: project.status, toStatus, changed, flags };
}

async function ownerEmail(ownerId: string) {
  const owner = await db.query.users.findFirst({ where: eq(users.id, ownerId), columns: { email: true, name: true } });
  return owner;
}

async function notifyHeld(project: Project, flags: ModerationFlag[], reason: ModerationReason) {
  const serious = flags.filter((f) => f.severity !== "info");
  const list = serious.map((f) => `• ${f.label}${f.evidence ? ` – «${f.evidence.slice(0, 160)}»` : ""}`).join("\n");
  await notifyAdmins(
    reason === "overvaking" ? `Publisert prosjekt trukket tilbake: ${project.title}` : `Prosjekt venter på vurdering: ${project.title}`,
    `«${project.title}» venter på manuell vurdering.\n\nFunn:\n${list || "• Krever manuell godkjenning"}\n\nÅpne modereringskøen: ${site.url}/admin/prosjekter/${project.id}`,
  );
  const owner = await ownerEmail(project.ownerId);
  if (owner) {
    await sendMail(
      owner.email,
      `Prosjektet ditt venter på manuell kontroll`,
      `Hei ${owner.name}!\n\n«${project.title}» er ${reason === "overvaking" ? "midlertidig skjult" : "ikke publisert ennå"} fordi den automatiske kontrollen fant noe en moderator må se på. Det betyr ikke at du har gjort noe galt. Mange prosjekter sjekkes manuelt.\n\nDu kan følge status under Mine prosjekter: ${site.url}/mine-prosjekter`,
    );
  }
}

async function notifyPublished(project: Project) {
  const owner = await ownerEmail(project.ownerId);
  if (owner) {
    await sendMail(
      owner.email,
      `«${project.title}» er publisert`,
      `Hei ${owner.name}!\n\nProsjektet ditt er kontrollert og publisert: ${site.url}/prosjekter/${project.slug}\n\nTakk for at du deler!`,
    );
  }
}
