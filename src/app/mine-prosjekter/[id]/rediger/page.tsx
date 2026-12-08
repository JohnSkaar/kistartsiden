import { and, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectForm } from "@/components/forms/ProjectForm";
import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Rediger prosjekt" };
export const maxDuration = 60;

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/mine-prosjekter/${id}/rediger`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const project = await db.query.projects.findFirst({ where: and(eq(projects.id, id), eq(projects.ownerId, user.id)) });
  if (!project) notFound();
  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <Link href="/mine-prosjekter" className="text-sm text-mist hover:text-aurora">← Mine prosjekter</Link>
      <h1 className="display mt-6 text-[clamp(2.6rem,5vw,4.5rem)] text-paper">Rediger «{project.title}»</h1>
      <p className="mt-4 text-paper/75">
        Når du lagrer, kontrolleres prosjektet på nytt, og du avgir erklæringen på nytt.
        {project.requiresManualReview && " Fordi en moderator har vurdert prosjektet tidligere, går endringen til manuell vurdering."}
      </p>
      <div className="mt-12">
        <ProjectForm project={project} />
      </div>
    </div>
  );
}
