import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Personvern" };

export default function PrivacyPage() {
  const ai = Boolean(process.env.ANTHROPIC_API_KEY);
  const mail = Boolean(process.env.RESEND_API_KEY);
  return (
    <LegalPage eyebrow="Personvern" title="Personvernerklæring" updated="8. desember 2026">
      <h2>Behandlingsansvarlig</h2>
      <p>
        {site.controller} er behandlingsansvarlig for personopplysningene i {site.name}. Spørsmål om personvern sendes til{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
      <h2>Hva vi lagrer, og hvorfor</h2>
      <ul>
        <li>
          <strong>Brukerkonto:</strong> navn, e-postadresse, passord (bare som en sikker, saltet hash), rolle og tidspunkt for
          når du godtok vilkårene. Grunnlag: avtale (GDPR art. 6 nr. 1 b).
        </li>
        <li>
          <strong>Prosjekter og erklæringer:</strong> det du skriver i skjemaet, hvilke punkter du har bekreftet, versjon og
          tidspunkt. Grunnlag: avtale, og berettiget interesse i å dokumentere at retningslinjene er godtatt (art. 6 nr. 1 f).
        </li>
        <li>
          <strong>Moderering og sikkerhet:</strong> resultater av automatisk kontroll, moderatorbeslutninger, rapporter, og en
          saltet hash av IP-adressen (aldri IP-adressen i klartekst) for å hindre misbruk. Grunnlag: berettiget interesse i å
          holde tjenesten trygg og lovlig (art. 6 nr. 1 f).
        </li>
      </ul>
      <h2>Informasjonskapsler</h2>
      <p>
        Vi bruker bare én nødvendig informasjonskapsel, som holder deg innlogget. Vi bruker ingen analyse- eller
        markedsføringskapsler, og derfor ber vi ikke om samtykke til dem.
      </p>
      <h2>Lagringstid</h2>
      <p>
        Opplysningene lagres så lenge du har bruker. Sletter du brukeren, slettes prosjekter, erklæringer og innlogginger
        umiddelbart. Tekniske logger for hastighetsbegrensning slettes etter to døgn.
      </p>
      <h2>Databehandlere</h2>
      <ul>
        <li>Vercel Inc. – drift av nettsiden (EU-region, standard personvernbestemmelser).</li>
        <li>Neon / Postgres-leverandør – database (EU-region).</li>
        {mail && <li>Resend – utsending av e-post.</li>}
        {ai && <li>Anthropic – KI-vurdering av innsendte prosjekter. Innholdet brukes ikke til å trene modeller.</li>}
      </ul>
      <h2>Dine rettigheter</h2>
      <p>
        Du har rett til innsyn, retting, sletting, begrensning, dataportabilitet og til å protestere. Du kan laste ned dataene
        dine og slette brukeren under <Link href="/konto">Konto</Link>. Mener du at vi behandler opplysninger i strid med
        regelverket, kan du klage til Datatilsynet.
      </p>
    </LegalPage>
  );
}
