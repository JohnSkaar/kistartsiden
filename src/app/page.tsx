import Link from "next/link";

import { Closing } from "@/components/home/Closing";
import { HeroFilm } from "@/components/home/HeroFilm";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Manifesto } from "@/components/home/Manifesto";
import { Reveal } from "@/components/motion/Reveal";
import { RevealText } from "@/components/motion/RevealText";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { GUIDELINE_PRINCIPLES } from "@/lib/guidelines";
import { countPublished, listPublished } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Forsiden skal vises selv om databasen har en forbigående feil.
  const [latest, count] = await Promise.all([listPublished({ limit: 6 }), countPublished()]).catch((err) => {
    console.error("Kunne ikke hente prosjekter til forsiden", err);
    return [[], 0] as [Awaited<ReturnType<typeof listPublished>>, number];
  });
  return (
    <>
      <HeroFilm projectCount={count} />
      <Manifesto />
      <HowItWorks />

      <section className="container-x py-28 sm:py-36" aria-labelledby="nyeste">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-4">Nylig publisert</p>
            <RevealText as="h2" className="display text-[clamp(2.4rem,5vw,4.5rem)] text-paper">
              <span id="nyeste">Nye lys på kartet</span>
            </RevealText>
          </div>
          <Link href="/prosjekter" className="btn-ghost self-start sm:self-auto">
            Se alle prosjekter
          </Link>
        </div>
        {latest.length ? (
          <Reveal stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </Reveal>
        ) : (
          <div className="card flex flex-col items-start gap-4 p-8 sm:p-12">
            <p className="display text-3xl text-paper">Fjorden venter på det første lyset.</p>
            <p className="max-w-xl text-paper/70">Ingen prosjekter er publisert ennå. Bli den første som deler noe du har laget med KI.</p>
            <Link href="/send-inn" className="btn-primary">
              Send inn det første prosjektet
            </Link>
          </div>
        )}
      </section>

      <section className="border-y border-white/10 bg-night/40 py-24 sm:py-32" aria-labelledby="prinsipper">
        <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow mb-4">Retningslinjer</p>
            <RevealText as="h2" className="display text-[clamp(2.4rem,4.5vw,4rem)] text-paper">
              <span id="prinsipper">Fire ting vi ber alle om</span>
            </RevealText>
            <p className="mt-6 max-w-md text-paper/70">
              Prinsippene bygger på personvernforordningen, åndsverkloven og EUs KI-forordning. Hvert prosjekt får en erklæring
              som lagres med versjon og tidspunkt.
            </p>
            <Link href="/retningslinjer" className="btn-ghost mt-8">
              Les hele retningslinjene
            </Link>
          </div>
          <Reveal stagger className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
            {GUIDELINE_PRINCIPLES.map((p, i) => (
              <div key={p.title} className="bg-ink p-7 sm:p-9">
                <span className="font-mono text-xs text-amber">0{i + 1}</span>
                <h3 className="display mt-3 text-3xl text-paper">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/70">{p.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <Closing />
    </>
  );
}
