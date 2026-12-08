"use server";

import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { moderationEvents, projects, reports, sessions, users, type ProjectStatus } from "@/lib/db/schema";
import { sendMail } from "@/lib/mail";
import { moderateProject } from "@/lib/moderation/pipeline";
import { site } from "@/lib/site";

async function loadProject(formData: FormData) {
  const id = String(formData.get("projectId") ?? "");
  const project = await db.query.projects.findFirst({ where: eq(projects.id, id), with: { owner: true } });
  if (!project) redirect("/admin");
  return project;
}

async function setStatus(
  formData: FormData,
  toStatus: ProjectStatus,
  action: string,
  opts: { requireNote?: boolean; manual: boolean; notify?: (note: string) => { subject: string; text: string } },
) {
  const admin = await requireAdmin();
  const project = await loadProject(formData);
  const note = String(formData.get("note") ?? "")
    .trim()
    .slice(0, 2000);
  if (opts.requireNote && !note) redirect(`/admin/prosjekter/${project.id}?feil=begrunnelse`);

  await db
    .update(projects)
    .set({
      status: toStatus,
      requiresManualReview: opts.manual,
      reviewNote: note || null,
      publishedAt: toStatus === "published" && !project.publishedAt ? new Date() : project.publishedAt,
    })
    .where(eq(projects.id, project.id));
  if (toStatus === "published" || toStatus === "rejected") {
    await db
      .update(reports)
      .set({ status: "resolved" })
      .where(and(eq(reports.projectId, project.id), eq(reports.status, "open")));
  }
  await db.insert(moderationEvents).values({
    projectId: project.id,
    actor: "admin",
    actorId: admin.id,
    action,
    fromStatus: project.status,
    toStatus,
    reason: note || null,
  });
  if (opts.notify && project.owner) {
    const { subject, text } = opts.notify(note);
    await sendMail(project.owner.email, subject, `Hei ${project.owner.name}!\n\n${text}`);
  }
  redirect(`/admin/prosjekter/${project.id}?lagret=1`);
}

export async function approveProjectAction(formData: FormData) {
  await requireAdmin();
  const project = await loadProject(formData);
  await setStatus(formData, "published", "godkjent", {
    manual: false,
    notify: (note) => ({
      subject: `«${project.title}» er godkjent og publisert`,
      text: `Prosjektet ditt er vurdert og publisert: ${site.url}/prosjekter/${project.slug}${note ? `\n\nKommentar fra moderator: ${note}` : ""}`,
    }),
  });
}

export async function rejectProjectAction(formData: FormData) {
  await requireAdmin();
  const project = await loadProject(formData);
  await setStatus(formData, "rejected", "avvist", {
    requireNote: true,
    manual: true,
    notify: (note) => ({
      subject: `«${project.title}» ble ikke publisert`,
      text: `Prosjektet ditt ble vurdert og ikke publisert.\n\nBegrunnelse: ${note}\n\nDu kan rette prosjektet og sende det inn på nytt under Mine prosjekter. Er du uenig i vurderingen, kan du svare på denne e-posten eller skrive til ${site.contactEmail}.`,
    }),
  });
}

export async function unpublishProjectAction(formData: FormData) {
  await requireAdmin();
  const project = await loadProject(formData);
  await setStatus(formData, "unpublished", "avpublisert-av-moderator", {
    requireNote: true,
    manual: true,
    notify: (note) => ({
      subject: `«${project.title}» er midlertidig skjult`,
      text: `En moderator har skjult prosjektet ditt.\n\nBegrunnelse: ${note}\n\nDu kan rette prosjektet og be om ny vurdering under Mine prosjekter, eller klage til ${site.contactEmail}.`,
    }),
  });
}

export async function holdProjectAction(formData: FormData) {
  await setStatus(formData, "pending_review", "satt-til-vurdering", { manual: true });
}

export async function rescanProjectAction(formData: FormData) {
  await requireAdmin();
  const project = await loadProject(formData);
  await moderateProject(project.id, "manuell");
  redirect(`/admin/prosjekter/${project.id}?skannet=1`);
}

export async function setUserStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const status = formData.get("status") === "suspended" ? "suspended" : "active";
  const target = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!target || target.id === admin.id || target.role === "admin") redirect("/admin/brukere");

  await db.update(users).set({ status }).where(eq(users.id, userId));
  if (status === "suspended") {
    await db.delete(sessions).where(eq(sessions.userId, userId));
    const visible = await db.query.projects.findMany({
      where: and(eq(projects.ownerId, userId), inArray(projects.status, ["published", "scanning", "pending_review"])),
      columns: { id: true, status: true },
    });
    if (visible.length) {
      await db
        .update(projects)
        .set({ status: "unpublished", requiresManualReview: true })
        .where(inArray(projects.id, visible.map((p) => p.id)));
      await db.insert(moderationEvents).values(
        visible.map((p) => ({
          projectId: p.id,
          actor: "admin" as const,
          actorId: admin.id,
          action: "eier-sperret",
          fromStatus: p.status,
          toStatus: "unpublished",
        })),
      );
    }
  }
  redirect("/admin/brukere?lagret=1");
}
