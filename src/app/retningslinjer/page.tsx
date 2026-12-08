import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";
import { ACCOUNT_TERMS, DECLARATION_VERSION, PROJECT_DECLARATION } from "@/lib/guidelines";
import { RISK_AREAS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Retningslinjer",
  description: "Hva som kan publiseres på KI-startsiden, og hvordan innhold kontrolleres.",
};

export default function GuidelinesPage() {
  return (
    <LegalPage eyebrow="Retningslinjer" title="Det vi ber alle om" updated="8. desember 2026">
      <p>
        KI-startsiden er åpen for alle som vil vise fram KI-prosjekter: studenter, forskere, gründere og hobbyutviklere. For at
        alle skal kunne stole på det som ligger her, må hvert prosjekt følge retningslinjene under. De bygger på
        personvernforordningen (GDPR) og personopplysningsloven, åndsverkloven, markedsføringsloven og EUs forordning om kunstig
        intelligens (KI-forordningen).
      </p>

      <h2>Erklæringen for hvert prosjekt</h2>
      <p>
        Når du sender inn eller endrer et prosjekt, bekrefter du punktene under. Erklæringen lagres med versjon ({DECLARATION_VERSION}),
        tidspunkt og en anonymisert teknisk referanse.
      </p>
      <ul>
        {PROJECT_DECLARATION.map((d) => (
          <li key={d.key}>
            <strong>{d.title}:</strong> {d.text}
          </li>
        ))}
      </ul>

      <h2>Ved opprettelse av bruker</h2>
      <ul>
        {ACCOUNT_TERMS.map((d) => (
          <li key={d.key}>
            <strong>{d.title}:</strong> {d.text}
          </li>
        ))}
      </ul>

      <h2>Dette publiserer vi ikke</h2>
      <ul>
        <li>Personopplysninger om andre uten lovlig grunnlag, og aldri fødselsnummer, kontonummer eller helseopplysninger.</li>
        <li>Innhold, data eller modeller som krenker opphavsrett, lisenser eller varemerker.</li>
        <li>
          KI-bruk som er forbudt etter KI-forordningen artikkel 5: skadelig manipulasjon, utnytting av sårbare grupper, sosial
          poengsetting, risikovurdering av personer for kriminalitet basert på profilering, ikke-målrettet innsamling av
          ansiktsbilder, følelsesgjenkjenning på arbeidsplass og i utdanning, biometrisk kategorisering etter sensitive
          egenskaper og biometrisk fjernidentifikasjon i sanntid.
        </li>
        <li>Deepfakes eller avkledning av virkelige personer uten samtykke, og alt seksualisert innhold som involverer mindreårige.</li>
        <li>Hatefulle ytringer, trakassering, voldsoppfordring, våpen- eller eksplosivoppskrifter.</li>
        <li>Skadevare, phishing, svindel, spam og skjult markedsføring.</li>
      </ul>

      <h2>Høyrisiko er velkommen, men merkes</h2>
      <p>
        KI-forordningen regner enkelte bruksområder som høyrisiko. Prosjekter innenfor disse områdene kan publiseres som demo,
        læring eller forskning. De må merkes i skjemaet og vurderes alltid av et menneske før publisering:
      </p>
      <ul>
        {RISK_AREAS.filter((r) => r.value !== "none").map((r) => (
          <li key={r.value}>{r.label}</li>
        ))}
      </ul>

      <h2 id="moderering">Slik kontrolleres innhold</h2>
      <h3>1. Automatisk kontroll før publisering</h3>
      <p>
        Teksten du skriver, og den lenkede siden, sjekkes for tegn på personopplysninger (blant annet gyldige fødselsnumre og
        kortnumre), forbudt KI-praksis, deepfakes, skadevare, opphavsrettsbrudd og spam. Lenker sjekkes for skjulte mål,
        interne adresser og blokkerte domener. Hvis tjenesten er satt opp med KI-moderering, vurderer også en språkmodell
        innholdet opp mot disse retningslinjene.
      </p>
      <h3>2. Manuell vurdering ved mistanke</h3>
      <p>
        Finner kontrollen noe mistenkelig, publiseres ikke prosjektet automatisk. Det venter på en moderator. Det samme gjelder
        når den lenkede siden ikke kan hentes, og når prosjektet er merket som høyrisiko. En mistanke er ikke en avgjørelse.
        Mange prosjekter godkjennes etter en rask titt.
      </p>
      <h3>3. Overvåking etter publisering</h3>
      <p>
        Publiserte sider kontrolleres jevnlig. Endrer innholdet seg til noe som bryter retningslinjene, skjules prosjektet
        midlertidig til en moderator har sett på det. Brukere kan også rapportere innhold. Ved flere rapporter skjules
        prosjektet til det er vurdert.
      </p>
      <h3>4. Begrunnelse og klage</h3>
      <p>
        Avvises eller skjules et prosjekt, får eieren en begrunnelse på e-post. Du kan rette prosjektet og sende det inn på nytt,
        eller klage på avgjørelsen ved å svare på e-posten. Se også <Link href="/vilkar">vilkårene</Link>.
      </p>
    </LegalPage>
  );
}
