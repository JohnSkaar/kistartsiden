"use client";

import { useRef, type ElementType, type ReactNode } from "react";

import { gsap, useGSAP } from "@/lib/motion";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  /** "scroll": når elementet kommer inn i bildet. "load": med en gang. */
  when?: "scroll" | "load";
  stagger?: boolean;
};

/** Myk opptoning nedenfra. Med stagger animeres direkte barn hver for seg. */
export function Reveal({ children, as: Tag = "div", className, delay = 0, when = "scroll", stagger = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const targets = stagger ? Array.from(el.children) : el;
      // Ved stagger animeres barna; selve beholderen må gjøres synlig, ellers arver barna «hidden».
      if (stagger) gsap.set(el, { autoAlpha: 1 });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            delay,
            stagger: stagger ? 0.08 : 0,
            scrollTrigger: when === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
          },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(targets, { autoAlpha: 1 });
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} data-reveal="" className={className}>
      {children}
    </Tag>
  );
}
