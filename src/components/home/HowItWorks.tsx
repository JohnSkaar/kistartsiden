"use client";

import Image from "next/image";
import { useRef } from "react";

import { assets } from "@/lib/assets";
import { gsap, useGSAP } from "@/lib/motion";

const STEPS = [
  {
    n: "01",
    title: "Opprett bruker",
    text: "Én konto, tydelige vilkår. Du bekrefter alder og at du har lest retningslinjene og personvernerklæringen.",
    image: assets.lantern,
    alt: "En tent lykt på en brygge ved fjorden om natten",
  },
  {
    n: "02",
    title: "Send inn med erklæring",
    text: "Beskriv prosjektet, oppgi hvilke KI-modeller og data det bygger på, og avgi en etisk og rettslig erklæring.",
    image: assets.boat,
    alt: "En robåt med lykt i baugen som legger ut på en stille fjord",
  },
  {
    n: "03",
    title: "Kontroll før publisering",
    text: "Teksten og den lenkede siden sjekkes for personopplysninger, opphavsrett og forbudt KI-bruk. Ved mistanke venter publiseringen på et menneske.",
    image: assets.lighthouse,
    alt: "Et fyrtårn som lyser over fjorden",
  },
  {
    n: "04",
    title: "Overvåket over tid",
    text: "Publiserte sider sjekkes jevnlig. Endrer innholdet seg til noe som bryter retningslinjene, skjules prosjektet til det er vurdert.",
    image: assets.keyframeDawn,
    alt: "Lys langs fjorden bundet sammen av tynne lystråder ved morgengry",
  },
];

/** Festet horisontal fortelling på store skjermer, vanlig liste på mobil. */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: true,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-step-img]").forEach((img) => {
          gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="slik-fungerer-det" aria-label="Slik fungerer det" className="relative overflow-hidden lg:h-[100svh]">
      <div ref={track} className="flex flex-col gap-14 py-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-10 lg:py-0 lg:pl-12 lg:pr-[12vw]">
        <div className="container-x lg:w-[34vw] lg:max-w-none lg:shrink-0 lg:px-0">
          <p className="eyebrow mb-5">Slik fungerer det</p>
          <h2 className="display text-[clamp(2.6rem,5vw,5rem)] text-paper">
            Fra idé til <em className="text-amber">trygt publisert</em>
          </h2>
          <p className="mt-6 max-w-md text-paper/70">
            Alt som publiseres, er sjekket. Ikke for å stoppe nysgjerrighet, men for at alle skal kunne stole på det de finner her.
          </p>
        </div>
        {STEPS.map((s) => (
          <article key={s.n} className="container-x lg:w-[min(30vw,440px)] lg:shrink-0 lg:px-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10">
              <Image data-step-img src={s.image} alt={s.alt} fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <span className="absolute left-5 top-5 font-mono text-xs tracking-[0.2em] text-aurora">{s.n}</span>
              <div className="absolute inset-x-5 bottom-5">
                <h3 className="display text-3xl text-paper">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/75">{s.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
