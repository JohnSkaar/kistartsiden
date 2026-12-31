import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/ui/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Personvern" };

export default function PrivacyPage() {
  const ai = Boolean(process.env.ANTHROPIC_API_KEY);
  const mail = Boolean(process.env.RESEND_API_KEY);
  const maaling = Boolean(site.cfBeaconToken);
  return (
    <LegalPage eyebrow="Personvern" title="Personvernerklæring" updated={maaling ? "31. desember 2026" : "8. desember 2026"}>
      <h2>Behandlingsansvarlig</h2>
      <p>
        {site.controller} er behandlingsansvarlig for personopplysningene i {site.name}. Spørsmål om personvern sendes til{" "}
        <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
      <h2>Hva vi lagrer, og hvorfor</h2>
      <ul>
        <li>
          <strong>Brukerkonto:</strong> navn og e-postadresse (vises aldri offentlig), et anonymt brukernavn (initialer og løpenummer, som er det andre ser), passord (bare som en sikker, saltet hash), rolle og tidspunkt for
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
        <li>
          <strong>Meldinger mellom medlemmer:</strong> innholdet, avsender, mottaker og tidspunkt. Meldingene er bare synlige
          for de to partene. Moderatorer ser bare en melding hvis mottakeren rapporterer den. Grunnlag: avtale (art. 6 nr. 1 b).
        </li>
      </ul>
      <h2>Informasjonskapsler</h2>
      <ul>
        <li>
          <strong>ks_session</strong> holder deg innlogget. Den er nødvendig og varer i opptil 30 dager.
        </li>
        <li>
          <strong>ks_intro_sett</strong> husker at du har sett introen, slik at du går rett til prosjektene neste gang. Den
          inneholder bare verdien «1», ingen personopplysninger, og varer i 12 måneder. Du kan slette den i nettleseren, eller
          se introen igjen via lenken på prosjektsiden.
        </li>
      </ul>
      <p>Vi bruker ingen analyse-, sporings- eller markedsføringskapsler.</p>
      {maaling && (
        <>
          <h2>Besøksstatistikk</h2>
          <p>
            Vi teller besøk på de åpne sidene med Cloudflare Web Analytics, uten informasjonskapsler. Vi ser hvilken side
            besøket startet på, hvor det kom fra, land, type nettleser og enhet, og hvor raskt siden ble lastet. Sider med
            meldinger, medlemmer, konto og passord telles ikke. Grunnlag: berettiget interesse i å se om siden blir brukt
            (art. 6 nr. 1 f).
          </p>
        </>
      )}
      <h2>Lagringstid</h2>
      <p>
        Opplysningene lagres så lenge du har bruker. Sletter du brukeren, slettes prosjekter, erklæringer, meldinger
        (også samtalepartnerens kopi) og innlogginger umiddelbart. Tekniske logger for hastighetsbegrensning slettes etter to døgn.
      </p>
      <h2>Databehandlere</h2>
      <ul>
        <li>Vercel Inc. – drift av nettsiden (EU-region, standard personvernbestemmelser).</li>
        <li>Neon / Postgres-leverandør – database (EU-region).</li>
        {maaling && <li>Cloudflare Inc. – besøksstatistikk.</li>}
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
