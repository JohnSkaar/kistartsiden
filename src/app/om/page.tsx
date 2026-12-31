import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";

export const metadata: Metadata = { title: "Om KI-startsiden" };

export default function AboutPage() {
  return (
    <LegalPage eyebrow="Om" title="En startside for det som bygges nå">
      <p>
        Før var det vanskelige å få satt en idé ut i livet. Med KI kan nesten hvem som helst bygge en side på en
        ettermiddag. Nå er kunsten å bli sett. KI-startsiden er stedet for å vise fram ideen din, bli inspirert av andres og
        finne noen å slå seg sammen med, enten det er en partner, en tester eller en investor.
      </p>
      <p>
        Alle kan opprette bruker og dele. Bidragsytere er anonyme utad, men alle med bruker kan ta kontakt med hverandre via
        meldinger på siden. Sidene sjekkes kort før de vises, slik at startsiden forblir et godt sted å være.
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
        Filmen på forsiden viser en fjord ved nattetid der lys tennes ett for ett og knyttes sammen mens morgenen kommer: ideer som
        blir sett og finner hverandre. Filmen og bildene er laget med Higgsfield.
      </p>
    </LegalPage>
  );
}
