import Link from "next/link";

import { hostOf, screenshotSrc } from "@/lib/format";
import { categoryLabel } from "@/lib/site";

import { ProjectCover } from "./ProjectCover";

export type CardProject = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  url: string;
  screenshotAt: Date | string | null;
};

/** Kompakt kort: et glimt av siden, navn og én setning. Én knapp åpner siden i en ny fane. */
export function ProjectCard({ project: p, priority = false }: { project: CardProject; priority?: boolean }) {
  const src = screenshotSrc(p);
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-night/70 transition-colors duration-300 hover:border-aurora/40">
      <Link href={`/prosjekter/${p.slug}`} className="block flex-1" aria-label={`${p.title} – les mer`}>
        <div className="relative aspect-[16/10] overflow-hidden bg-fjord">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element -- skjermbildet serveres ferdig komprimert fra vår egen rute
            <img
              src={src}
              alt={`Glimt av ${hostOf(p.url)}`}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <ProjectCover seed={p.slug} className="h-full w-full" />
          )}
          <span className="absolute left-2 top-2 rounded-full bg-ink/75 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-paper/80 backdrop-blur">
            {categoryLabel(p.category)}
          </span>
        </div>
        <div className="px-3 pb-2 pt-3">
          <h3 className="truncate text-[0.95rem] font-semibold text-paper group-hover:text-aurora">{p.title}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-paper/65">{p.tagline}</p>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer nofollow ugc"
          className="btn-ghost w-full !px-3 !py-1.5 text-xs"
        >
          Besøk siden ↗
        </a>
      </div>
    </article>
  );
}

export const PROJECT_GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";
