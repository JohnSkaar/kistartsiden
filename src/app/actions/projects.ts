"use server";

import { and, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { declarations, moderationEvents, projects, reports } from "@/lib/db/schema";
import { slugify } from "@/lib/format";
import { DECLARATION_VERSION } from "@/lib/guidelines";
import { mailEnabled, notifyAdmins } from "@/lib/mail";
import { moderateProject } from "@/lib/moderation/pipeline";
import { screenUrl } from "@/lib/moderation/url";
import { rateLimit } from "@/lib/rate-limit";
import { clientInfo } from "@/lib/request";
import { REPORT_REASONS } from "@/lib/reports";
import { site } from "@/lib/site";
import { formValues, projectSchema, toFieldErrors, type FormState, type ProjectInput } from "@/lib/validation";

function parseProject(formData: FormData) {
  return projectSchema.safeParse({
    title: formData.get("title") ?? "",
    tagline: formData.get("tagline") ?? "",
    description: formData.get("description") ?? "",
    url: formData.get("url") ?? "",
    repoUrl: formData.get("repoUrl") ?? "",
    category: formData.get("category") ?? "",
    tags: formData.get("tags") ?? "",
    aiTools: formData.get("aiTools") ?? "",
    dataSources: formData.get("dataSources") ?? "",
    license: formData.get("license") ?? "",
    personalData: formData.get("personalData") ?? "",
    riskArea: formData.get("riskArea") ?? "",
    declaration: formData.getAll("declaration").map(String),
  });
}

/** Lenker som åpenbart ikke kan brukes, stoppes allerede i skjemaet. */
function hardUrlErrors(data: ProjectInput) {
  const errors: Record<string, string> = {};
  const main = screenUrl(data.url).find((f) => f.severity === "block");
  if (main) errors.url = main.label;
  const repo = data.repoUrl ? screenUrl(data.repoUrl, "Kodelenke").find((f) => f.severity === "block") : undefined;
  if (repo) errors.repoUrl = repo.label;
  return errors;
}

async function uniqueSlug(title: string, ignoreId?: string) {
  const base = slugify(title);
  for (let i = 0; i < 20; i++) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const hit = await db.query.projects.findFirst({ where: eq(projects.slug, candidate), columns: { id: true } });
    if (!hit || hit.id === ignoreId) return candidate;
  }
  return `${base}-${crypto.randomUUID().slice(0, 6)}`;
}

function projectValues(data: ProjectInput) {
  return {
    title: data.title,
    tagline: data.tagline,
    description: data.description,
    url: data.url,
    repoUrl: data.repoUrl,
    category: data.category,
    tags: data.tags,
    aiTools: data.aiTools,
    dataSources: data.dataSources,
    license: data.license,
    personalData: data.personalData,
    riskArea: data.riskArea,
  };
}

export async function createProjectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn?neste=/send-inn");
  const values = formValues(formData);

  if (mailEnabled() && !user.emailVerifiedAt) {
    return { message: "Bekreft e-postadressen din før du sender inn. Sjekk innboksen, eller be om ny lenke under Mine prosjekter.", values };
  }
  if (!(await rateLimit(`submit:${user.id}`, 10, 86_400))) {
    return { message: "Du har sendt inn mange prosjekter i dag. Prøv igjen i morgen.", values };
  }

  const parsed = parseProject(formData);
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), values, message: "Noen felt må rettes." };
  const urlErrors = hardUrlErrors(parsed.data);
  if (Object.keys(urlErrors).length) return { errors: urlErrors, values, message: "Lenken kan ikke brukes." };

  const { ipHash, userAgent } = await clientInfo();
  const slug = await uniqueSlug(parsed.data.title);
  const [project] = await db
    .insert(projects)
    .values({ ...projectValues(parsed.data), slug, ownerId: user.id, status: "scanning" })
    .returning({ id: projects.id });

  await db.insert(declarations).values({
    projectId: project.id,
    userId: user.id,
    version: DECLARATION_VERSION,
    items: parsed.data.declaration,
    ipHash,
    userAgent,
  });
  await db.insert(moderationEvents).values({
    projectId: project.id,
    actor: "owner",
    actorId: user.id,
    action: "sendt-inn",
    toStatus: "scanning",
    reason: `Erklæring ${DECLARATION_VERSION} avgitt`,
  });

  // Kontrollen kjører etter at svaret er sendt. Cron-jobben plukker opp alt som blir hengende.
  after(() => moderateProject(project.id, "ny").catch((err) => console.error("Moderering feilet", err)));
  redirect(`/mine-prosjekter?sendt=${project.id}`);
}

export async function updateProjectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const id = String(formData.get("projectId") ?? "");
  const values = formValues(formData);
  const existing = await db.query.projects.findFirst({ where: and(eq(projects.id, id), eq(projects.ownerId, user.id)) });
  if (!existing) return { message: "Fant ikke prosjektet." };

  if (!(await rateLimit(`edit:${user.id}`, 30, 86_400))) {
    return { message: "Du har gjort mange endringer i dag. Prøv igjen senere.", values };
  }

  const parsed = parseProject(formData);
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), values, message: "Noen felt må rettes." };
  const urlErrors = hardUrlErrors(parsed.data);
  if (Object.keys(urlErrors).length) return { errors: urlErrors, values, message: "Lenken kan ikke brukes." };

  const { ipHash, userAgent } = await clientInfo();
  const slug = parsed.data.title !== existing.title ? await uniqueSlug(parsed.data.title, existing.id) : existing.slug;

  await db
    .update(projects)
    .set({ ...projectValues(parsed.data), slug, status: "scanning" })
    .where(eq(projects.id, existing.id));
  await db.insert(declarations).values({
    projectId: existing.id,
    userId: user.id,
    version: DECLARATION_VERSION,
    items: parsed.data.declaration,
    ipHash,
    userAgent,
  });
  await db.insert(moderationEvents).values({
    projectId: existing.id,
    actor: "owner",
    actorId: user.id,
    action: "endret",
    fromStatus: existing.status,
    toStatus: "scanning",
    reason: `Endret og ny erklæring ${DECLARATION_VERSION} avgitt`,
  });

  after(() => moderateProject(existing.id, "endret").catch((err) => console.error("Moderering feilet", err)));
  redirect(`/mine-prosjekter?endret=${existing.id}`);
}

export async function hideProjectAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const id = String(formData.get("projectId") ?? "");
  const p = await db.query.projects.findFirst({ where: and(eq(projects.id, id), eq(projects.ownerId, user.id)) });
  if (p && p.status !== "unpublished" && p.status !== "rejected") {
    await db.update(projects).set({ status: "unpublished" }).where(eq(projects.id, p.id));
    await db.insert(moderationEvents).values({
      projectId: p.id,
      actor: "owner",
      actorId: user.id,
      action: "skjult-av-eier",
      fromStatus: p.status,
      toStatus: "unpublished",
    });
  }
  redirect("/mine-prosjekter");
}

export async function republishProjectAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const id = String(formData.get("projectId") ?? "");
  const p = await db.query.projects.findFirst({ where: and(eq(projects.id, id), eq(projects.ownerId, user.id)) });
  if (p && p.status === "unpublished") {
    const next = p.requiresManualReview ? "pending_review" : "scanning";
    await db.update(projects).set({ status: next }).where(eq(projects.id, p.id));
    await db.insert(moderationEvents).values({
      projectId: p.id,
      actor: "owner",
      actorId: user.id,
      action: "ba-om-publisering",
      fromStatus: p.status,
      toStatus: next,
    });
    if (next === "scanning") {
      after(() => moderateProject(p.id, "gjenpublisering").catch((err) => console.error("Moderering feilet", err)));
    } else {
      after(() =>
        notifyAdmins(`Ber om ny vurdering: ${p.title}`, `Eieren ber om at «${p.title}» publiseres igjen.\n\n${site.url}/admin/prosjekter/${p.id}`),
      );
    }
  }
  redirect("/mine-prosjekter");
}

export async function deleteProjectAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/logg-inn");
  const id = String(formData.get("projectId") ?? "");
  if (formData.get("bekreft") === "ja") {
    await db.delete(projects).where(and(eq(projects.id, id), eq(projects.ownerId, user.id)));
  }
  redirect("/mine-prosjekter?slettet=1");
}


export async function reportProjectAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (formData.get("nettsted")) return { ok: true, message: "Takk! Rapporten er mottatt." };
  const projectId = String(formData.get("projectId") ?? "");
  const reason = String(formData.get("reason") ?? "");
  const message = String(formData.get("message") ?? "")
    .trim()
    .slice(0, 2000);
  if (!REPORT_REASONS.some((r) => r.value === reason)) return { errors: { reason: "Velg en grunn" } };

  const { ipHash } = await clientInfo();
  if (!(await rateLimit(`report:${ipHash}`, 10, 3600))) return { message: "For mange rapporter fra deg. Prøv igjen senere." };

  const project = await db.query.projects.findFirst({ where: eq(projects.id, projectId) });
  if (!project || project.status !== "published") return { message: "Fant ikke prosjektet." };

  const user = await getCurrentUser();
  await db.insert(reports).values({ projectId, reporterId: user?.id ?? null, reason, message: message || null, ipHash });

  const [{ n }] = await db
    .select({ n: sql<number>`count(distinct coalesce(${reports.reporterId}::text, ${reports.ipHash}))::int` })
    .from(reports)
    .where(and(eq(reports.projectId, projectId), eq(reports.status, "open")));
  const threshold = Number(process.env.REPORT_THRESHOLD ?? 3);
  const severe = reason === "personvern" || reason === "skadelig" || reason === "forbudt-ki";
  const hold = n >= threshold || (severe && n >= Math.max(1, threshold - 1));

  if (hold) {
    await db.update(projects).set({ status: "pending_review", requiresManualReview: true }).where(eq(projects.id, projectId));
  }
  await db.insert(moderationEvents).values({
    projectId,
    actor: "report",
    actorId: user?.id ?? null,
    action: hold ? "holdt-tilbake-etter-rapporter" : "rapportert",
    fromStatus: project.status,
    toStatus: hold ? "pending_review" : project.status,
    reason: REPORT_REASONS.find((r) => r.value === reason)?.label,
    details: { antallRapporter: n },
  });
  after(() =>
    notifyAdmins(
      hold ? `Skjult etter rapporter: ${project.title}` : `Ny rapport: ${project.title}`,
      `Grunn: ${REPORT_REASONS.find((r) => r.value === reason)?.label}\n${message ? `Melding: ${message}\n` : ""}Åpne rapporter: ${n}${
        hold ? "\n\nProsjektet er midlertidig skjult til det er vurdert." : ""
      }\n\n${site.url}/admin/prosjekter/${projectId}`,
    ),
  );
  return { ok: true, message: "Takk! Rapporten er mottatt og blir vurdert." };
}
