export const site = {
  name: "KI-startsiden",
  shortName: "KI-startsiden",
  tagline: "Startsiden for nye ideer",
  description:
    "Del siden din, bli sett og finn noen å slå deg sammen med. En åpen startside for nye ideer og prosjekter, for inspirasjon, samarbeid og investorer.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kistartsiden.no").replace(/\/$/, ""),
  locale: "nb_NO",
  contactEmail: process.env.CONTACT_EMAIL ?? "kontakt@kistartsiden.no",
  /** Navnet på den som er behandlingsansvarlig etter GDPR. Settes i miljøvariabel. */
  controller: process.env.ORG_NAME ?? "KI-startsiden",
  /** Cloudflare Web Analytics. Koden er offentlig. Er den ikke satt, måles ingenting. */
  cfBeaconToken: (process.env.CF_BEACON_TOKEN ?? "").trim(),
};

export const CATEGORIES = [
  { slug: "sprak-og-tekst", label: "Språk og tekst" },
  { slug: "bilde-og-video", label: "Bilde og video" },
  { slug: "lyd-og-tale", label: "Lyd og tale" },
  { slug: "data-og-analyse", label: "Data og analyse" },
  { slug: "utdanning", label: "Utdanning og læring" },
  { slug: "helse-og-velferd", label: "Helse og velferd" },
  { slug: "klima-og-baerekraft", label: "Klima og bærekraft" },
  { slug: "kunst-og-kreativitet", label: "Kunst og kreativitet" },
  { slug: "sport-og-fritid", label: "Sport og fritid" },
  { slug: "utviklerverktoy", label: "Verktøy for utviklere" },
  { slug: "forskning", label: "Forskning" },
  { slug: "offentlig-sektor", label: "Offentlig sektor" },
  { slug: "annet", label: "Annet" },
] as const;

export const LICENSES = [
  "MIT",
  "Apache-2.0",
  "GPL-3.0",
  "CC BY 4.0",
  "CC BY-SA 4.0",
  "CC BY-NC 4.0",
  "Proprietær – alle rettigheter forbeholdt",
  "Annet / se prosjektsiden",
] as const;

export const PERSONAL_DATA_OPTIONS = [
  { value: "none", label: "Nei, prosjektet behandler ikke personopplysninger" },
  { value: "anonymized", label: "Bare anonymiserte eller syntetiske data" },
  { value: "consent", label: "Ja, med samtykke fra de registrerte" },
  { value: "other_basis", label: "Ja, med et annet behandlingsgrunnlag (beskrives i teksten)" },
] as const;

/** Områder som regnes som høyrisiko i EUs KI-forordning (vedlegg III), forenklet. */
export const RISK_AREAS = [
  { value: "none", label: "Ingen av disse" },
  { value: "utdanning", label: "Utdanning: opptak, vurdering, eksamensovervåking" },
  { value: "arbeid", label: "Arbeidsliv: rekruttering, utvelgelse, oppfølging av ansatte" },
  { value: "tjenester", label: "Tilgang til tjenester: kreditt, forsikring, offentlige ytelser" },
  { value: "helse", label: "Helse og medisinsk beslutningsstøtte" },
  { value: "biometri", label: "Biometri: identifisering eller kategorisering av personer" },
  { value: "rettshandhevelse", label: "Politi, migrasjon, grensekontroll eller rettsvesen" },
  { value: "infrastruktur", label: "Kritisk infrastruktur" },
] as const;

export function categoryLabel(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? "Annet";
}

export function optionLabel<T extends { value: string; label: string }>(list: readonly T[], value: string) {
  return list.find((o) => o.value === value)?.label ?? value;
}

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
