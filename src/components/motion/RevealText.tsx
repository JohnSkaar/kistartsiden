"use client";

import { useRef, type ElementType, type ReactNode } from "react";

import { gsap, SplitText, useGSAP } from "@/lib/motion";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  when?: "scroll" | "load";
};

/**
 * Maskert linje-for-linje-avsløring. Teksten splittes fra ekte DOM-innhold,
 * så skjermlesere og søkemotorer får den originale teksten.
 */
export function RevealText({ children, as: Tag = "h2", className, delay = 0, when = "scroll" }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "ks-line", aria: "auto" });
          gsap.set(el, { autoAlpha: 1 });
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.25,
            stagger: 0.09,
            delay,
            scrollTrigger: when === "scroll" ? { trigger: el, start: "top 85%", once: true } : undefined,
          });
        });
        return () => split?.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { autoAlpha: 1 });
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
