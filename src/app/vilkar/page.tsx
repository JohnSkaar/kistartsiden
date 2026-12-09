import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";
import { TERMS_VERSION } from "@/lib/guidelines";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Vilkår for bruk" };

export default function TermsPage() {
  return (
    <LegalPage eyebrow={`Vilkår · ${TERMS_VERSION}`} title="Vilkår for bruk" updated="8. desember 2026">
      <h2>1. Om tjenesten</h2>
      <p>
        {site.name} ({site.url.replace("https://", "")}) er en katalog der registrerte brukere kan publisere beskrivelser av og lenker
        til KI-prosjekter. Tjenesten drives av {site.controller}. Kontakt: <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
      <h2>2. Bruker</h2>
      <p>
        Du må være 18 år, eller ha samtykke fra foresatte, for å opprette bruker. Du er ansvarlig for å holde passordet ditt
        hemmelig og for det som skjer med brukeren din. Én person per bruker.
      </p>
      <h2>3. Ditt innhold og ditt ansvar</h2>
      <p>
        Du beholder alle rettigheter til prosjektet ditt. Du er ansvarlig for at innholdet du publiserer og lenker til, er
        lovlig og følger <Link href="/retningslinjer">retningslinjene</Link>, og for opplysningene du gir i erklæringen. Du gir{" "}
        {site.name} en ikke-eksklusiv, vederlagsfri rett til å vise tittel, beskrivelse og lenker så lenge prosjektet er
        publisert.
      </p>
      <h2>4. Anonymitet og meldinger</h2>
      <p>
        Andre brukere ser deg bare som brukernavnet ditt. Navn og e-postadresse vises aldri offentlig og deles aldri med andre
        medlemmer. Innloggede medlemmer kan sende hverandre meldinger på siden. Meldinger skal være saklige. Trakassering,
        spam, forsøk på å avsløre andres identitet og deling av andres personopplysninger er ikke tillatt og kan føre til
        sperring. Mottakeren kan rapportere en melding til moderator.
      </p>
      <h2>4b. Moderering</h2>
      <p>
        Alt innhold kontrolleres automatisk før publisering og overvåkes etterpå. Vi kan holde tilbake, skjule eller fjerne
        innhold vi mener bryter vilkårene, retningslinjene eller loven, og sperre brukere ved alvorlige eller gjentatte brudd. Du
        får en begrunnelse, og du kan klage ved å svare på e-posten eller skrive til {site.contactEmail}.
      </p>
      <h2>5. Varsling om ulovlig innhold</h2>
      <p>
        Alle kan rapportere innhold med knappen på prosjektsiden eller på e-post. Vi behandler varsler så raskt vi kan og
        skjuler innhold midlertidig ved alvorlig mistanke.
      </p>
      <h2>6. Ansvarsbegrensning</h2>
      <p>
        Lenkede prosjekter driftes av eierne, ikke av {site.name}. Vi kontrollerer innhold etter beste evne, men kan ikke
        garantere at alt er riktig, trygt eller tilgjengelig. Tjenesten leveres «som den er».
      </p>
      <h2>7. Endringer og avslutning</h2>
      <p>
        Vi kan endre vilkårene. Ved vesentlige endringer varsler vi registrerte brukere. Du kan når som helst slette brukeren din
        under <Link href="/konto">Konto</Link>.
      </p>
      <h2>8. Lovvalg</h2>
      <p>Vilkårene reguleres av norsk rett.</p>
    </LegalPage>
  );
}
