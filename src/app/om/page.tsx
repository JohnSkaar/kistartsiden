import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";

export const metadata: Metadata = { title: "Om KI-startsiden" };

export default function AboutPage() {
  return (
    <LegalPage eyebrow="Om" title="En startside for det som bygges nå">
      <p>
        Det lages flere KI-prosjekter enn noen gang: i klasserom, i forskningsgrupper, i små selskaper og hjemme ved
        kjøkkenbordet. KI-startsiden er et felles sted å vise dem fram, og et sted der det er trygt å bli inspirert.
      </p>
      <p>
        Alle kan opprette bruker og publisere. Hvert prosjekt kommer med en etisk og rettslig erklæring, og alt kontrolleres
        før det vises. Ved mistanke om brudd på retningslinjene venter publiseringen på et menneske.
      </p>
      <h2 id="moderering">Moderering i korte trekk</h2>
      <ul>
        <li>Automatisk kontroll av tekst, lenker og den lenkede siden før publisering.</li>
        <li>Manuell vurdering ved mistanke, ved høyrisikobruk og når siden ikke kan kontrolleres.</li>
        <li>Jevnlig overvåking av publiserte sider, og mulighet for alle til å rapportere.</li>
        <li>Begrunnelse og klagemulighet når noe stoppes.</li>
      </ul>
      <p>
        Les mer i <Link href="/retningslinjer">retningslinjene</Link>.
      </p>
      <h2>Designet</h2>
      <p>
        Hero-filmen viser en fjord ved nattetid der lys tennes ett for ett og knyttes sammen til et nettverk mens morgenen
        kommer: hvert prosjekt er et lys, og sammen blir de et nettverk. Filmen og bildene er laget med KI (Higgsfield), og vi
        sier det, fordi åpenhet er det første vi ber om.
      </p>
    </LegalPage>
  );
}
