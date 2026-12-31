"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { erEgetDomene, kanMaales, trygtOpphav } from "@/lib/maaling";

const SKRIPT = "https://static.cloudflareinsights.com/beacon.min.js";
let lastet = false;

/**
 * Cloudflare Web Analytics, uten informasjonskapsler. Teller ett besøk på den første åpne siden.
 * «spa: false»: bytte av side inne på nettstedet telles ikke, fordi skriptet da også ville sendt
 * adressene til lukkede sider. Koden i `token` er offentlig og ligger synlig i siden.
 */
export function Maaling({ token }: { token: string }) {
  const sti = usePathname();

  useEffect(() => {
    if (lastet || !kanMaales(sti) || !erEgetDomene(location.hostname) || !trygtOpphav(document.referrer, location.origin)) return;

    const start = () => {
      if (lastet || !kanMaales(location.pathname)) return;
      lastet = true;
      // Når fanen lukkes, sender skriptet lastetider sammen med adressen man står på. Stopp det på lukkede sider.
      const send = navigator.sendBeacon?.bind(navigator);
      if (send) {
        navigator.sendBeacon = (url, data) =>
          String(url).startsWith("https://cloudflareinsights.com/") && !kanMaales(location.pathname) ? true : send(url, data);
      }
      const s = document.createElement("script");
      s.type = "module";
      s.src = SKRIPT;
      s.dataset.cfBeacon = JSON.stringify({ token, spa: false });
      document.head.appendChild(s);
    };

    if (document.readyState === "complete") start();
    else {
      window.addEventListener("load", start, { once: true });
      return () => window.removeEventListener("load", start);
    }
  }, [sti, token]);

  return null;
}
