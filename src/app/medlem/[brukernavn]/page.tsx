import { and, desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PROJECT_GRID, ProjectCard } from "@/components/ui/ProjectCard";
import { getCurrentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { findMemberByUsername } from "@/lib/messages";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ brukernavn: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brukernavn } = await params;
  return { title: `Medlem ${brukernavn.toUpperCase()}`, robots: { index: false } };
}

/** Offentlig medlemsside: bare brukernavn og publiserte prosjekter – aldri navn eller e-post. */
export default async function MemberPage({ params }: Props) {
  const { brukernavn } = await params;
  const member = await findMemberByUsername(brukernavn);
  if (!member?.username) notFound();
  const [me, list] = await Promise.all([
    getCurrentUser(),
    db
      .select({ id: projects.id, slug: projects.slug, title: projects.title, tagline: projects.tagline, category: projects.category, url: projects.url, screenshotAt: projects.screenshotAt })
      .from(projects)
      .where(and(eq(projects.ownerId, member.id), eq(projects.status, "published")))
      .orderBy(desc(projects.publishedAt)),
  ]);
  const isMe = me?.id === member.id;
  const target = `/meldinger/${member.username}`;
  const since = new Intl.DateTimeFormat("nb-NO", { month: "long", year: "numeric" }).format(member.createdAt);

  return (
    <div className="container-x pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">Medlem siden {since}</p>
      <h1 className="display font-mono text-[clamp(3rem,8vw,6.5rem)] text-paper">{member.username}</h1>
      <p className="mt-4 max-w-xl text-paper/70">
        Alle bidragsytere er anonyme utad. Du kan kontakte dem gjennom meldinger her på siden, uten at noen av dere ser
        navn eller e-postadresse.
      </p>

      <div className="card mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        {isMe ? (
          <p className="text-paper/80">Dette er din offentlige side.</p>
        ) : me ? (
          <>
            <p className="text-paper/80">Vil du kontakte {member.username}?</p>
            <Link href={target} className="btn-primary">Send melding</Link>
          </>
        ) : (
          <>
            <p className="text-paper/80">Opprett en gratis bruker for å sende melding til {member.username}.</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/registrer?neste=${encodeURIComponent(target)}`} className="btn-primary">Opprett bruker</Link>
              <Link href={`/logg-inn?neste=${encodeURIComponent(target)}`} className="btn-ghost">Logg inn</Link>
            </div>
          </>
        )}
      </div>

      <h2 className="display mt-16 mb-6 text-4xl text-paper">Publiserte prosjekter</h2>
      {list.length ? (
        <div className={PROJECT_GRID}>
          {list.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <p className="text-paper/70">Ingen publiserte prosjekter ennå.</p>
      )}
    </div>
  );
}
