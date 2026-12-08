import Link from "next/link";

import { site } from "@/lib/site";

import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-night/40">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">{site.description}</p>
        </div>
        <nav aria-label="Om tjenesten" className="flex flex-col gap-2 text-sm text-paper/80">
          <span className="eyebrow mb-1">Tjenesten</span>
          <Link href="/prosjekter" className="hover:text-aurora">Prosjekter</Link>
          <Link href="/send-inn" className="hover:text-aurora">Send inn prosjekt</Link>
          <Link href="/om" className="hover:text-aurora">Om KI-startsiden</Link>
          <Link href="/om#moderering" className="hover:text-aurora">Slik modereres innhold</Link>
        </nav>
        <nav aria-label="Juridisk" className="flex flex-col gap-2 text-sm text-paper/80">
          <span className="eyebrow mb-1">Rammer</span>
          <Link href="/retningslinjer" className="hover:text-aurora">Retningslinjer</Link>
          <Link href="/vilkar" className="hover:text-aurora">Vilkår for bruk</Link>
          <Link href="/personvern" className="hover:text-aurora">Personvern og informasjonskapsler</Link>
          <a href={`mailto:${site.contactEmail}`} className="hover:text-aurora">{site.contactEmail}</a>
        </nav>
      </div>
      <div className="container-x flex flex-col justify-between gap-2 border-t border-white/5 py-6 text-xs text-mist sm:flex-row">
        <span>© {new Date().getFullYear()} {site.controller}</span>
        <span>Bare nødvendige informasjonskapsler. Ingen sporing.</span>
      </div>
    </footer>
  );
}
