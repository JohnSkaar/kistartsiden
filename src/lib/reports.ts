export const REPORT_REASONS = [
  { value: "personvern", label: "Personopplysninger eller personvern" },
  { value: "opphavsrett", label: "Brudd på opphavsrett eller lisens" },
  { value: "forbudt-ki", label: "Forbudt eller farlig KI-bruk" },
  { value: "skadelig", label: "Skadelig, hatefullt eller ulovlig innhold" },
  { value: "svindel", label: "Svindel, skadevare eller spam" },
  { value: "feil", label: "Feil eller villedende informasjon" },
  { value: "annet", label: "Annet" },
] as const;
