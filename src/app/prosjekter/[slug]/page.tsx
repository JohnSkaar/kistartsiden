import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ReportForm } from "@/components/forms/ReportForm";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDate, hostOf, screenshotSrc } from "@/lib/format";
import { getPublishedBySlug } from "@/lib/queries";
import { categoryLabel } from "@/lib/site";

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
  const me = await getCurrentUser();
  const src = screenshotSrc(p);
  const paragraphs = p.description.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
  const contactHref = ownerUsername ? (me ? `/meldinger/${ownerUsername}` : `/medlem/${ownerUsername}`) : null;

  return (
    <article className="pb-24 pt-24 sm:pt-28">
      <div className="container-x max-w-5xl">
        <Link href="/prosjekter" className="text-sm text-mist hover:text-aurora">
          ← Alle prosjekter
        </Link>

        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-fjord">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element -- ferdig komprimert skjermbilde fra egen rute
            <img src={src} alt={`Glimt av ${hostOf(p.url)}`} className="aspect-[16/10] w-full object-cover object-top" />
          ) : (
            <ProjectCover seed={p.slug} className="aspect-[16/10] h-auto w-full" />
          )}
        </div>

        <div className="mt-8 grid gap-10 md:grid-cols-[1.7fr_1fr]">
          <div>
            <p className="eyebrow mb-3">{categoryLabel(p.category)}</p>
            <h1 className="display text-[clamp(2.4rem,5vw,4.5rem)] text-paper">{p.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-paper/80">{p.tagline}</p>
            <div className="mt-8 max-w-2xl">
              {paragraphs.map((t, i) => (
                <p key={i} className="mb-5 whitespace-pre-line leading-relaxed text-paper/85">
                  {t}
                </p>
              ))}
            </div>
            {p.tags.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stikkord">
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

          <aside className="grid content-start gap-4">
            <a href={p.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="btn-primary w-full !py-3">
              Besøk siden ↗
            </a>
            <div className="card grid gap-3 p-5 text-sm">
              {ownerUsername && contactHref && (
                <div>
                  <p className="text-mist">Laget av</p>
                  <Link href={`/medlem/${ownerUsername}`} className="font-mono text-lg text-paper hover:text-aurora">
                    {ownerUsername}
                  </Link>
                  {me?.username !== ownerUsername && (
                    <Link href={contactHref} className="mt-3 block text-aurora underline">
                      Ta kontakt – samarbeid, tilbakemelding eller investering
                    </Link>
                  )}
                </div>
              )}
              <p className="text-mist">
                Delt {formatDate(p.publishedAt)} · {hostOf(p.url)}
                {p.repoUrl && (
                  <>
                    {" · "}
                    <a href={p.repoUrl} target="_blank" rel="noopener noreferrer nofollow ugc" className="underline hover:text-aurora">
                      kode
                    </a>
                  </>
                )}
              </p>
            </div>
            <ReportForm projectId={p.id} />
          </aside>
        </div>
      </div>
    </article>
  );
}
