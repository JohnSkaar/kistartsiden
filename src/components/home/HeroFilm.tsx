"use client";

import Link from "next/link";
import { useRef } from "react";

import { assets } from "@/lib/assets";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

/**
 * Scroll = tidslinje. På store skjermer styrer scrollingen filmen fra natt til
 * morgengry: lysene tennes og knyttes sammen til et nettverk mens du blar.
 * På mobil og ved redusert bevegelse spilles en lett versjon én gang (eller vises som stillbilde).
 */
export function HeroFilm({ projectCount }: { projectCount: number }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const v = video.current;
      if (!el || !v) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          scrub: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { scrub, mobile, reduced } = ctx.conditions as Record<string, boolean>;
          const split = SplitText.create(el.querySelector("[data-hero-title]"), {
            type: "lines",
            mask: "lines",
            aria: "auto",
          });
          gsap.set("[data-hero-title], [data-hero-fade]", { autoAlpha: 1 });

          if (reduced) return () => split.revert(); // bare stillbildet (poster)

          // Inngang: tittelen løftes opp linje for linje mens filmen tones inn.
          const intro = gsap.timeline({ delay: 0.15 });
          intro
            .from(v, { autoAlpha: 0, scale: 1.06, duration: 2.2 })
            .from(split.lines, { yPercent: 115, duration: 1.3, stagger: 0.1 }, 0.25)
            .from("[data-hero-fade]", { autoAlpha: 0, y: 18, duration: 1, stagger: 0.08 }, 0.7);

          if (mobile) {
            v.src = assets.heroMobile;
            v.play().catch(() => {});
            return () => split.revert();
          }

          if (scrub) {
            v.src = assets.heroScrub;
            v.load();
            v.pause();
            let target = 0;
            let current = 0;
            const st = ScrollTrigger.create({
              trigger: el,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              onUpdate: (self) => {
                if (Number.isFinite(v.duration)) target = self.progress * (v.duration - 0.05);
              },
            });
            // Dempet søking: videoen følger scroll-posisjonen mykt i stedet for å hoppe.
            const follow = () => {
              const d = target - current;
              if (Math.abs(d) > 0.001) {
                current += d * 0.18;
                if (v.readyState >= 2) v.currentTime = current;
              }
            };
            gsap.ticker.add(follow);

            // Tekstskifte: «Hvert prosjekt er et lys» → «Sammen blir de et nettverk».
            const story = gsap.timeline({
              scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
              defaults: { ease: "none" },
            });
            story
              .to("[data-hero-intro]", { autoAlpha: 0, yPercent: -12, duration: 0.25 }, 0.18)
              .fromTo("[data-hero-outro]", { autoAlpha: 0, yPercent: 12 }, { autoAlpha: 1, yPercent: 0, duration: 0.25 }, 0.55)
              .to("[data-hero-progress]", { scaleX: 1, duration: 1 }, 0);

            return () => {
              gsap.ticker.remove(follow);
              st.kill();
              split.revert();
            };
          }
          return () => split.revert();
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Introduksjon" className="relative h-[100svh] md:h-[320vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          poster={assets.heroPoster}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/10 to-ink" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />

        <div className="container-x relative flex h-full flex-col justify-end pb-16 sm:pb-20 md:justify-center md:pb-0">
          <div data-hero-intro className="max-w-3xl">
            <p data-hero-fade data-reveal="" className="eyebrow mb-6">
              Startsiden for nye KI-prosjekter
            </p>
            <h1 data-hero-title data-reveal="" className="display text-[clamp(3.2rem,9vw,8.5rem)] text-paper">
              Hvert prosjekt <em className="text-amber">er et lys.</em>
            </h1>
            <p data-hero-fade data-reveal="" className="mt-6 max-w-xl text-lg leading-relaxed text-paper/80 sm:text-xl">
              Del det du bygger med KI. Alle kan publisere, og hvert prosjekt kontrolleres for etikk, personvern og lov før det
              vises.
            </p>
            <div data-hero-fade data-reveal="" className="mt-9 flex flex-wrap gap-3">
              <Link href="/send-inn" className="btn-primary">
                Send inn prosjekt
              </Link>
              <Link href="/prosjekter" className="btn-ghost">
                Utforsk {projectCount === 1 ? "1 prosjekt" : projectCount > 1 ? `${projectCount} prosjekter` : "prosjektene"}
              </Link>
            </div>
          </div>

          <div
            data-hero-outro
            className="pointer-events-none invisible absolute inset-x-0 bottom-24 hidden text-center md:block"
            aria-hidden="true"
          >
            <p className="display text-[clamp(3rem,7vw,6.5rem)] text-paper">
              Sammen blir de <em className="text-aurora">et nettverk.</em>
            </p>
          </div>

          <div className="absolute bottom-8 left-5 right-5 hidden items-center gap-4 sm:left-8 sm:right-8 md:flex lg:left-12 lg:right-12">
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-mist">Bla for å se lysene tennes</span>
            <span className="h-px flex-1 bg-white/10">
              <span data-hero-progress className="block h-px origin-left scale-x-0 bg-aurora" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
