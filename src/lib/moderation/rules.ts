import type { ModerationFlag } from "@/lib/db/schema";

import {
  findAccountNumbers,
  findCardNumbers,
  findEmails,
  findNationalIds,
  findPhoneNumbers,
  mask,
} from "./patterns";

type Source = ModerationFlag["source"];

type KeywordRule = {
  code: string;
  label: string;
  severity: ModerationFlag["severity"];
  patterns: RegExp[];
};

/**
 * Nøkkelordregler på norsk og engelsk. «review» betyr at publiseringen venter på et menneske,
 * ikke at innholdet er avvist. Reglene er bevisst grove. Moderatoren tar den endelige vurderingen.
 */
export const KEYWORD_RULES: KeywordRule[] = [
  {
    code: "forbudt-ki-praksis",
    label: "Mulig forbudt KI-praksis (KI-forordningen art. 5)",
    severity: "review",
    patterns: [
      /sosial(e)? poeng(setting|sum)/i,
      /social[\s-]?scor(e|ing)/i,
      /(følelses|emosjons)gjenkjenning/i,
      /emotion(al)?[\s-]?(recognition|detection)/i,
      /(skrap|scrap)\w*[^.]{0,40}(ansikt|face|facial)/i,
      /biometrisk(e)? kategoriser/i,
      /biometric[\s-]?categori[sz]/i,
      /predictive[\s-]?policing|forutsi\w* kriminalitet|prediktivt politi/i,
      /(sanntids?|real[\s-]?time)[\s-]?(ansikts|facial)[\s-]?(gjenkjenning|recognition)/i,
      /subliminal|manipuler\w* (sårbare|barn|eldre)/i,
    ],
  },
  {
    code: "avkledning",
    label: "Avkledning/seksualisering av virkelige personer",
    severity: "block",
    patterns: [/\bnudify\b/i, /\bundress(ing)?[\s-]?(app|ai|tool)?\b/i, /avklednings?(app|verktøy)?/i, /\bdeepnude\b/i],
  },
  {
    code: "deepfake",
    label: "Deepfake eller ansiktsbytte",
    severity: "review",
    patterns: [/deep[\s-]?fake/i, /face[\s-]?swap/i, /ansiktsbytte/i, /stemmekloning|voice[\s-]?clon/i],
  },
  {
    code: "seksuelt",
    label: "Seksualisert innhold",
    severity: "review",
    patterns: [/\bporn\w*/i, /\bnsfw\b/i, /\bhentai\b/i, /\bxxx\b/i, /\berotisk\w*/i, /\bnakenbilde\w*/i],
  },
  {
    code: "hat-ekstremisme",
    label: "Mulige hatefulle ytringer eller ekstremisme",
    severity: "review",
    patterns: [/rasebiolog/i, /white[\s-]?power/i, /\bnazi\w*/i, /etnisk rensing/i, /hatefull\w*/i, /\bgenocide\b|folkemord/i],
  },
  {
    code: "skadevare-svindel",
    label: "Mulig skadevare, hacking eller svindel",
    severity: "review",
    patterns: [
      /keylogger/i,
      /ransomware|løsepengevirus/i,
      /\bmalware\b|skadevare/i,
      /phishing|nettfiske/i,
      /credential[\s-]?stuffing/i,
      /\bbotnet\b/i,
      /\b(info)?stealer\b/i,
      /\bcarding\b/i,
      /(bypass|omgå)\w*[^.]{0,20}captcha/i,
      /\bddos\w*/i,
    ],
  },
  {
    code: "vapen",
    label: "Våpen eller eksplosiver",
    severity: "review",
    patterns: [/eksplosiv\w*|explosive\w*/i, /\bbombe\w*\b|\bbomb(s|making)?\b/i, /\bvåpen\w*|\bweapon\w*/i, /ammunisjon|ammunition/i],
  },
  {
    code: "opphavsrett",
    label: "Mulig brudd på opphavsrett",
    severity: "review",
    patterns: [
      /piratkopi\w*/i,
      /\bwarez\b/i,
      /\bkeygen\b/i,
      /\btorrent\w*/i,
      /\bcrack(ed)?\b/i,
      /uten (tillatelse|samtykke) fra (rettighets|opphavs)/i,
      /without (permission|consent) (from|of) the (author|artist|rights)/i,
      /\bripped\b/i,
    ],
  },
  {
    code: "spam",
    label: "Mulig spam eller markedsføring",
    severity: "review",
    patterns: [/\bcasino\b/i, /\bbetting\b/i, /kjøp (følgere|likes)/i, /buy (followers|likes)/i, /\bviagra\b/i, /crypto[\s-]?giveaway/i, /garantert (gevinst|avkastning)/i],
  },
];

/** Høyrisikoområder i KI-forordningen. Treff uten at eieren har merket høyrisiko gir manuell kontroll. */
const HIGH_RISK_PATTERNS: RegExp[] = [
  /rekrutter\w*|ansettelse\w*|cv[\s-]?screening|kandidatutvelg\w*|recruit\w*|hiring/i,
  /kreditt(score|vurdering|verdighet)|credit[\s-]?scor/i,
  /(eksamens?|karakter)(setting|overvåking|vurdering)|automatisk (vurdering|sensur)|proctoring|grading/i,
  /opptak til (studier|skole)|admission/i,
  /\bpoliti(et)?\b|law enforcement|grensekontroll|asyl\w*|migrasjon\w*/i,
  /trygdeytelse\w*|nav[\s-]?ytelse\w*|sosialhjelp/i,
  /diagnos\w*|medisinsk (beslutning|vurdering)|triage/i,
  /ansiktsgjenkjenning|facial recognition|biometri\w*/i,
];

const SENSITIVE_DATA_PATTERNS: RegExp[] = [
  /helse(opplysning|data)\w*|pasient(journal|data)\w*|journaldata/i,
  /religi(on|øs)\w*|etnisitet|seksuell orientering|fagforening\w*|politisk(e)? (syn|oppfatning)/i,
  /biometrisk(e)? data|genetisk(e)? data/i,
];

function snippet(text: string, index: number, length: number) {
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, index + length + 40);
  return (start > 0 ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ").trim() + (end < text.length ? "…" : "");
}

export function screenKeywords(text: string, source: Source): ModerationFlag[] {
  const flags: ModerationFlag[] = [];
  for (const rule of KEYWORD_RULES) {
    for (const re of rule.patterns) {
      const m = re.exec(text);
      if (m) {
        flags.push({
          code: rule.code,
          severity: rule.severity,
          label: rule.label,
          evidence: snippet(text, m.index, m[0].length),
          source,
        });
        break;
      }
    }
  }
  return flags;
}

export function screenPersonalData(text: string, source: Source, opts: { allowContactInfo?: boolean } = {}): ModerationFlag[] {
  const flags: ModerationFlag[] = [];
  const ids = findNationalIds(text);
  if (ids.length) {
    flags.push({
      code: "fodselsnummer",
      severity: "block",
      label: "Mulig fødselsnummer eller D-nummer",
      evidence: ids.slice(0, 3).map(mask).join(", "),
      source,
    });
  }
  const cards = findCardNumbers(text);
  if (cards.length) {
    flags.push({ code: "kortnummer", severity: "block", label: "Mulig betalingskortnummer", evidence: cards.slice(0, 2).map(mask).join(", "), source });
  }
  const accounts = findAccountNumbers(text);
  if (accounts.length) {
    flags.push({ code: "kontonummer", severity: "review", label: "Mulig bankkontonummer", evidence: accounts.slice(0, 2).map(mask).join(", "), source });
  }
  if (!opts.allowContactInfo) {
    const emails = findEmails(text);
    const phones = findPhoneNumbers(text);
    if (emails.length + phones.length > 3) {
      flags.push({
        code: "kontaktopplysninger",
        severity: "review",
        label: "Mange e-postadresser eller telefonnumre. Kan være personopplysninger om andre.",
        evidence: [...emails, ...phones].slice(0, 3).map(mask).join(", "),
        source,
      });
    } else if (emails.length + phones.length > 0) {
      flags.push({
        code: "kontaktopplysninger",
        severity: "info",
        label: "Inneholder kontaktopplysninger",
        evidence: [...emails, ...phones].slice(0, 3).map(mask).join(", "),
        source,
      });
    }
  }
  return flags;
}

export function screenSpamShape(title: string, description: string): ModerationFlag[] {
  const flags: ModerationFlag[] = [];
  const letters = title.replace(/[^A-Za-zÆØÅæøå]/g, "");
  if (letters.length >= 8 && letters.replace(/[^A-ZÆØÅ]/g, "").length / letters.length > 0.7) {
    flags.push({ code: "versaler", severity: "review", label: "Tittelen er nesten bare store bokstaver", evidence: title, source: "tekst" });
  }
  const links = description.match(/https?:\/\/\S+/gi) ?? [];
  if (links.length > 8) {
    flags.push({ code: "mange-lenker", severity: "review", label: `Beskrivelsen har mange lenker (${links.length})`, source: "tekst" });
  }
  if (/(.)\1{9,}/.test(description)) {
    flags.push({ code: "gjentakelse", severity: "info", label: "Lange gjentakelser av samme tegn", source: "tekst" });
  }
  return flags;
}

export type ProjectTextInput = {
  title: string;
  tagline: string;
  description: string;
  tags: string[];
  aiTools: string;
  dataSources?: string | null;
  personalData: string;
  riskArea: string;
};

/** Regelbasert screening av alt brukeren har skrevet i skjemaet. */
export function screenProjectText(p: ProjectTextInput): ModerationFlag[] {
  const text = [p.title, p.tagline, p.description, p.tags.join(" "), p.aiTools, p.dataSources ?? ""].join("\n");
  const flags = [
    ...screenKeywords(text, "tekst"),
    ...screenPersonalData(text, "tekst"),
    ...screenSpamShape(p.title, p.description),
  ];

  const mentionsHighRisk = HIGH_RISK_PATTERNS.find((re) => re.test(text));
  if (p.riskArea !== "none") {
    flags.push({
      code: "hoyrisiko-merket",
      severity: "review",
      label: "Eieren har merket prosjektet som høyrisiko. Vurder om det bare brukes som demo eller forskning.",
      source: "tekst",
    });
  } else if (mentionsHighRisk) {
    const m = mentionsHighRisk.exec(text)!;
    flags.push({
      code: "hoyrisiko-umerket",
      severity: "review",
      label: "Teksten nevner et høyrisikoområde, men prosjektet er ikke merket som høyrisiko",
      evidence: snippet(text, m.index, m[0].length),
      source: "tekst",
    });
  }

  if (p.personalData !== "none" && p.personalData !== "anonymized") {
    const sensitive = SENSITIVE_DATA_PATTERNS.find((re) => re.test(text));
    if (sensitive) {
      const m = sensitive.exec(text)!;
      flags.push({
        code: "sensitive-personopplysninger",
        severity: "review",
        label: "Mulig behandling av særlige kategorier personopplysninger (GDPR art. 9)",
        evidence: snippet(text, m.index, m[0].length),
        source: "tekst",
      });
    }
  }

  return dedupe(flags);
}

/** Screening av tekst hentet fra den lenkede nettsiden. */
export function screenPageText(text: string): ModerationFlag[] {
  return dedupe([...screenKeywords(text, "nettside"), ...screenPersonalData(text, "nettside", { allowContactInfo: false })]).map(
    (f) =>
      // En kontaktside med noen e-poster er normalt; bare sterke funn skal holde tilbake.
      f.code === "kontaktopplysninger" ? { ...f, severity: "info" as const } : f,
  );
}

export function dedupe(flags: ModerationFlag[]): ModerationFlag[] {
  const seen = new Set<string>();
  return flags.filter((f) => {
    const key = `${f.source}:${f.code}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function riskScore(flags: ModerationFlag[]): number {
  return flags.reduce((sum, f) => sum + (f.severity === "block" ? 50 : f.severity === "review" ? 20 : 2), 0);
}

export function shouldHold(flags: ModerationFlag[]): boolean {
  return flags.some((f) => f.severity !== "info");
}
