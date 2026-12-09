import Link from "next/link";
import { after } from "next/server";

import { Closing } from "@/components/home/Closing";
import { HeroFilm } from "@/components/home/HeroFilm";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Manifesto } from "@/components/home/Manifesto";
import { Reveal } from "@/components/motion/Reveal";
import { PROJECT_GRID, ProjectCard } from "@/components/ui/ProjectCard";
import { countPublished, listPublished } from "@/lib/queries";
import { backfillMissingScreenshots } from "@/lib/screenshot";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function HomePage() {
  // Forsiden skal vises selv om databasen har en forbigående feil.
  const [latest, count] = await Promise.all([listPublished({ limit: 10 }), countPublished()]).catch((err) => {
    console.error("Kunne ikke hente prosjekter til forsiden", err);
    return [[], 0] as [Awaited<ReturnType<typeof listPublished>>, number];
  });
  after(() => backfillMissingScreenshots(latest).catch(() => undefined));
  return (
    <>
      <HeroFilm projectCount={count} />

      <section className="container-x pb-10 pt-16 sm:pt-20" aria-labelledby="nyeste">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">Akkurat delt</p>
            <h2 id="nyeste" className="display text-[clamp(2rem,4vw,3.2rem)] text-paper">
              De nyeste ideene
            </h2>
          </div>
          <Link href="/prosjekter" className="btn-ghost shrink-0 !py-2">
            Se alle{count > 0 ? ` ${count}` : ""}
          </Link>
        </div>
        {latest.length ? (
          <Reveal stagger className={PROJECT_GRID}>
            {latest.map((p, i) => (
              <ProjectCard key={p.id} project={p} priority={i < 5} />
            ))}
          </Reveal>
        ) : (
          <div className="card flex flex-col items-start gap-4 p-8">
            <p className="display text-3xl text-paper">Her kommer de første ideene.</p>
            <p className="max-w-xl text-paper/70">Bli den første som deler noe du har laget.</p>
            <Link href="/send-inn" className="btn-primary">
              Del ideen din
            </Link>
          </div>
        )}
      </section>

      <Manifesto />
      <HowItWorks />
      <Closing />
    </>
  );
}
