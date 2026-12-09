"use client";

import { useRef } from "react";

import { gsap, SplitText, useGSAP } from "@/lib/motion";

const TEXT =
  "Før var det vanskelige å få satt en idé ut i livet. Nå kan nesten hvem som helst bygge en side på en ettermiddag. Det som skiller, er om noen ser den. Her viser du fram det du har laget, finner inspirasjon og møter folk som vil være med, enten de vil samarbeide eller investere.";

/** Ord-for-ord-avsløring som følger scrollen. */
export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(el, { type: "words", aria: "auto" });
        gsap.fromTo(
          split.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
        return () => split.revert();
      });
    },
    { scope: ref },
  );
  return (
    <section className="container-x py-28 sm:py-40" aria-label="Manifest">
      <p className="eyebrow mb-8">Hvorfor startsiden</p>
      <p ref={ref} className="display max-w-5xl text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.06] text-paper">
        {TEXT}
      </p>
    </section>
  );
}
