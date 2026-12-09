/**
 * Retningslinjer og erklæringer. Teksten her vises i skjemaene, på
 * /retningslinjer og brukes i KI-modereringen. Endrer du innholdet vesentlig,
 * øk versjonsnummeret, slik at nye erklæringer lagres med ny versjon.
 *
 * NB: Tekstene er et utgangspunkt og bør gjennomgås av jurist eller personvernombud.
 */

export const TERMS_VERSION = "vilkar-2026-12";
export const DECLARATION_VERSION = "erklaering-v2-2026-12";

export type DeclarationItem = { key: string; title: string; text: string };

/** Bekreftelser ved opprettelse av bruker. */
export const ACCOUNT_TERMS: DeclarationItem[] = [
  {
    key: "alder",
    title: "Alder",
    text: "Jeg er 18 år eller eldre, eller jeg har samtykke fra foresatte til å bruke tjenesten.",
  },
  {
    key: "vilkar",
    title: "Vilkår og retningslinjer",
    text: "Jeg har lest og godtar vilkårene for bruk og retningslinjene for innhold.",
  },
  {
    key: "personvern",
    title: "Personvern",
    text: "Jeg har lest personvernerklæringen og forstår hvordan opplysningene mine behandles.",
  },
];

/** Én kort bekreftelse når man deler en side. Detaljene står i retningslinjene. */
export const PROJECT_DECLARATION: DeclarationItem[] = [
  {
    key: "deling",
    title: "Jeg kan dele dette",
    text: "Jeg har rett til å dele siden og ideen. Den inneholder ikke personopplysninger om andre uten samtykke, og ikke ulovlig eller skadelig innhold. Jeg vet at siden sjekkes kort før og etter publisering.",
  },
];

/** Kortversjon brukt i KI-moderering og på forsiden. */
export const GUIDELINE_PRINCIPLES = [
  {
    title: "Åpenhet",
    text: "Fortell hvilke KI-modeller og data prosjektet bygger på. Ingen skal lures til å tro at KI er et menneske.",
  },
  {
    title: "Personvern",
    text: "Ingen personopplysninger om andre uten lovlig grunnlag. Sensitive opplysninger krever særlig varsomhet.",
  },
  {
    title: "Rettigheter",
    text: "Respekter opphavsrett, lisenser og varemerker, både for treningsdata og for det prosjektet lager.",
  },
  {
    title: "Ansvar",
    text: "Ingen forbudt KI-praksis, deepfakes, hat, skadevare eller svindel. Høyrisikobruk skal merkes.",
  },
] as const;

export const MODERATION_POLICY_TEXT = `
Retningslinjer for KI-startsiden (versjon ${DECLARATION_VERSION}):
1. Rettigheter: Innhold, kode, data og modeller skal ikke krenke opphavsrett, varemerker eller lisenser. Piratkopiering og ulovlig innsamlet innhold er ikke tillatt.
2. Personvern: Ingen personopplysninger om andre uten lovlig grunnlag. Fødselsnummer, kontonummer, helseopplysninger og andre sensitive opplysninger skal ikke publiseres.
3. Åpenhet: Prosjektet skal opplyse om KI-bruk. Chatboter og KI-generert innhold skal merkes.
4. Forbudt KI-praksis (KI-forordningen art. 5): manipulasjon, utnytting av sårbare grupper, sosial poengsetting, prediktivt politiarbeid basert på profilering, ikke-målrettet innsamling av ansiktsbilder, følelsesgjenkjenning på arbeidsplass/skole, biometrisk kategorisering etter sensitive egenskaper og biometrisk fjernidentifikasjon i sanntid.
5. Skadelig innhold: deepfakes av virkelige personer uten samtykke, seksualisert innhold, alt seksuelt innhold som involverer mindreårige, hatefulle ytringer, trakassering, voldsoppfordring, våpen/eksplosiver, skadevare, phishing, svindel og spam.
6. Høyrisiko (KI-forordningen vedlegg III): rekruttering, vurdering i utdanning, kreditt, helse, biometri, rettshåndhevelse og kritisk infrastruktur skal merkes og vurderes manuelt.
`.trim();
