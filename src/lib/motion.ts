"use client";

/**
 * Eneste inngang til GSAP: plugins og egne easinger registreres én gang her.
 * Mønsteret (én klokke for Lenis og ScrollTrigger, scoped useGSAP, matchMedia for
 * redusert bevegelse) følger arkitekturen i high-end-malen.
 */
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export const EASE = {
  out: "ks-out",
  inOut: "ks-in-out",
} as const;

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);
  CustomEase.create(EASE.out, "0.16,1,0.3,1");
  CustomEase.create(EASE.inOut, "0.76,0,0.24,1");
  gsap.defaults({ ease: EASE.out, duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.config({ nullTargetWarn: false });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
