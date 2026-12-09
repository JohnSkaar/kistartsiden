import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReportForm } from "@/components/forms/ReportForm";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { db } from "@/lib/db";
import { declarations } from "@/lib/db/schema";
import { formatDate, hostOf } from "@/lib/format";
import { PROJECT_DECLARATION } from "@/lib/guidelines";
import { getPublishedBySlug } from "@/lib/queries";
import { categoryLabel, optionLabel, PERSONAL_DATA_OPTIONS, RISK_AREAS } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const row = await getPublishedBySlug(slug);
  if (!row) return { title: "Fant ikke prosjektet" };
  return { title: row.project.title, description: row.project.tagline };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const row = await getPublishedBySlug(slug);
  if (!row) notFound();
  const { project: p, ownerUsername } = row;
  const declaration = await db.query.declarations.findFirst({
    where: eq(declarations.projectId, p.id),
    orderBy: desc(declarations.createdAt),
  });
  const paragraphs = p.description.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  const facts: [string, string][] = [
    ["Kategori", categoryLabel(p.category)],
    ["KI-modeller og tjenester", p.aiTools],
    ["Datakilder", p.dataSources ?? "Ikke oppgitt"],
    ["Lisens", p.license],
    ["Personopplysninger", optionLabel(PERSONAL_DATA_OPTIONS, p.personalData)],
    ["Høyrisikoområde", optionLabel(RISK_AREAS, p.riskArea)],
    ["Publisert", formatDate(p.publishedAt)],
  ];

  return (
    <article className="pb-28 pt-28 sm:pt-32">
      <div className="container-x">
        <Link href="/prosjekter" className="text-sm text-mist hover:text-aurora">
          ← Alle prosjekter
        </Link>
        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
          <ProjectCover seed={p.slug} className="aspect-[21/8] h-auto w-full" />
        </div>
        <div className="mt-10 grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <p className="eyebrow mb-4">{categoryLabel(p.category)}</p>
            <h1 className="display text-[clamp(2.8rem,6vw,5.5rem)] text-paper">{p.title}</h1>
            <p className="mt-5 text-xl leading-relaxed text-paper/80">{p.tagline}</p>
            {ownerUsername && (
              <p className="mt-3 text-sm text-mist">
                Av{" "}
                <Link href={`/medlem/${ownerUsername}`} className="font-mono text-paper underline decoration-white/30 underline-offset-4 hover:text-aurora">
                  {ownerUsername}
                </Link>{" "}
                · send en melding via brukernavnet
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={p.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="btn-primary">
                Åpne prosjektet · {hostOf(p.url)} ↗
              </a>
              {p.repoUrl && (
                <a href={p.repoUrl} target="_blank" rel="noopener noreferrer nofollow ugc" className="btn-ghost">
                  Se koden ↗
                </a>
              )}
            </div>
            <div className="mt-12 max-w-2xl">
              {paragraphs.map((t, i) => (
                <p key={i} className="mb-5 whitespace-pre-line text-[1.05rem] leading-relaxed text-paper/85">
                  {t}
                </p>
              ))}
            </div>
            {p.tags.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stikkord">
                {p.tags.map((t) => (
                  <li key={t}>
                    <Link href={`/prosjekter?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/15 px-3 py-1 text-xs text-paper/75 hover:border-aurora hover:text-aurora">
                      #{t}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="grid content-start gap-6">
            <dl className="card divide-y divide-white/10">
              {facts.map(([k, v]) => (
                <div key={k} className="p-4">
                  <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mist">{k}</dt>
                  <dd className="mt-1 text-sm text-paper">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="card p-5">
              <p className="eyebrow mb-3">Erklæring</p>
              {declaration ? (
                <>
                  <p className="text-sm text-paper/80">
                    Eieren har avgitt etisk og rettslig erklæring ({declaration.version}) {formatDate(declaration.createdAt)}:
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm text-paper/75">
                    {PROJECT_DECLARATION.filter((d) => declaration.items.includes(d.key)).map((d) => (
                      <li key={d.key} className="flex gap-2">
                        <span className="text-aurora">✓</span> {d.title}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-mist">Ingen erklæring registrert.</p>
              )}
              <p className="mt-4 text-xs text-mist">Siden er kontrollert automatisk og overvåkes jevnlig. Lenket innhold er eierens ansvar.</p>
            </div>
            <ReportForm projectId={p.id} />
          </aside>
        </div>
      </div>
    </article>
  );
}
