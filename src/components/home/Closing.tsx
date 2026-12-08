"use client";

import Link from "next/link";
import { useRef } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";

const WORDS = ["Bygg", "Del", "Lær", "Del ærlig", "Inspirer", "Bygg trygt"];

/** Løpebånd som får fart av scroll-hastigheten, og en avsluttende oppfordring. */
export function Closing() {
  const root = useRef<HTMLElement>(null);
  const band = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tween = gsap.to(band.current, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 400);
            const dir = self.direction < 0 ? -1 : 1;
            gsap.to(tween, {
              timeScale: boost * dir,
              duration: 0.2,
              overwrite: true,
              onComplete: () => void gsap.to(tween, { timeScale: dir, duration: 1.2, overwrite: true }),
            });
          },
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  const row = [...WORDS, ...WORDS];
  return (
    <section ref={root} aria-label="Bli med" className="overflow-hidden border-t border-white/10 py-24 sm:py-32">
      <div className="whitespace-nowrap" aria-hidden="true">
        <div ref={band} className="inline-flex gap-10 pr-10">
          {[...row, ...row].map((w, i) => (
            <span key={i} className="display text-[clamp(3.5rem,10vw,9rem)] text-paper/90">
              {w}
              <span className="ml-10 text-amber">✦</span>
            </span>
          ))}
        </div>
      </div>
      <div className="container-x mt-16 flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
        <p className="max-w-xl text-lg text-paper/75">
          Har du laget noe med KI som andre bør se? Det tar fem minutter å sende inn, og du får beskjed når det er publisert.
        </p>
        <div className="flex gap-3">
          <Link href="/registrer" className="btn-primary">
            Opprett bruker
          </Link>
          <Link href="/retningslinjer" className="btn-ghost">
            Les retningslinjene
          </Link>
        </div>
      </div>
    </section>
  );
}
