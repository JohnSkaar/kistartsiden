import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";

import { Reveal } from "@/components/motion/Reveal";
import { PROJECT_GRID, ProjectCard } from "@/components/ui/ProjectCard";
import { listPublished } from "@/lib/queries";
import { backfillMissingScreenshots } from "@/lib/screenshot";
import { CATEGORIES } from "@/lib/site";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = {
  title: "Prosjekter",
  description: "Bla gjennom nye ideer og prosjekter – og ta kontakt med dem som har laget dem.",
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ q?: string; kategori?: string }> }) {
  const { q = "", kategori = "" } = await searchParams;
  const category = CATEGORIES.some((c) => c.slug === kategori) ? kategori : undefined;
  const items = await listPublished({ q: q.trim().slice(0, 100) || undefined, category, limit: 120 });
  after(() => backfillMissingScreenshots(items).catch(() => undefined));
  const linkFor = (slug?: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (slug) p.set("kategori", slug);
    const s = p.toString();
    return s ? `/prosjekter?${s}` : "/prosjekter";
  };
  return (
    <div className="container-x pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">Katalog</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(3rem,7vw,6rem)] text-paper">Prosjekter</h1>
        <Link href="/?intro=1" className="text-sm text-mist underline hover:text-aurora">Se introen</Link>
      </div>
      <form className="mt-8 flex max-w-2xl gap-3 sm:mt-10" role="search" action="/prosjekter">
        <label htmlFor="q" className="sr-only">Søk</label>
        <input id="q" name="q" defaultValue={q} placeholder="Søk etter ideer og stikkord" className="input" />
        {category && <input type="hidden" name="kategori" value={category} />}
        <button className="btn-primary shrink-0">Søk</button>
      </form>
      <nav
        aria-label="Kategorier"
        data-lenis-prevent
        className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden [&>a]:shrink-0 [&>a]:whitespace-nowrap"
      >
        <Link href={linkFor()} className={`rounded-full border px-3 py-1.5 text-sm ${!category ? "border-aurora text-aurora" : "border-white/15 text-paper/75 hover:border-white/40"}`}>
          Alle
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={linkFor(c.slug)}
            className={`rounded-full border px-3 py-1.5 text-sm ${category === c.slug ? "border-aurora text-aurora" : "border-white/15 text-paper/75 hover:border-white/40"}`}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      <div className="mt-12">
        {items.length ? (
          <Reveal stagger when="load" className={PROJECT_GRID}>
            {items.map((p, i) => (
              <ProjectCard key={p.id} project={p} priority={i < 8} />
            ))}
          </Reveal>
        ) : (
          <div className="card p-10 text-paper/75">
            {q || category ? "Ingen treff. Prøv et annet søk eller en annen kategori." : "Ingen prosjekter er publisert ennå."}
          </div>
        )}
      </div>
    </div>
  );
}
