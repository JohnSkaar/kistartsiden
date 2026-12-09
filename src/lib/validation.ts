import { z } from "zod";

import { ACCOUNT_TERMS, PROJECT_DECLARATION } from "@/lib/guidelines";
import { CATEGORIES } from "@/lib/site";
import { normalizeUrl } from "@/lib/moderation/url";

export type FieldErrors = Record<string, string>;

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string | string[]>;
};

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "E-postadressen er for lang")
  .pipe(z.email("Skriv inn en gyldig e-postadresse"));

export const passwordSchema = z
  .string()
  .min(10, "Passordet må ha minst 10 tegn")
  .max(200, "Passordet er for langt");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Skriv inn navnet ditt").max(80, "Navnet er for langt"),
    email,
    password: passwordSchema,
    terms: z.array(z.string()),
  })
  .refine((v) => ACCOUNT_TERMS.every((t) => v.terms.includes(t.key)), {
    message: "Du må bekrefte alle punktene for å opprette bruker",
    path: ["terms"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Skriv inn passordet"),
});

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .transform((v, ctx) => {
    if (!v) return null;
    const n = normalizeUrl(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "Ugyldig lenke" });
      return z.NEVER;
    }
    return n;
  });

export const projectSchema = z
  .object({
    title: z.string().trim().min(3, "Tittelen må ha minst 3 tegn").max(90, "Tittelen kan ha maks 90 tegn"),
    tagline: z.string().trim().min(10, "Skriv en kort beskrivelse på minst 10 tegn").max(160, "Maks 160 tegn"),
    description: z
      .string()
      .trim()
      .min(40, "Fortell litt mer om ideen (minst 40 tegn)")
      .max(6000, "Beskrivelsen kan ha maks 6000 tegn"),
    url: z
      .string()
      .trim()
      .min(1, "Legg inn en lenke til prosjektet")
      .max(500)
      .transform((v, ctx) => {
        const n = normalizeUrl(v);
        if (!n) {
          ctx.addIssue({ code: "custom", message: "Ugyldig lenke. Den må starte med https://" });
          return z.NEVER;
        }
        return n;
      }),
    repoUrl: optionalUrl,
    category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]], "Velg en kategori"),
    tags: z
      .string()
      .max(200)
      .transform((v) =>
        [...new Set(v.split(",").map((t) => t.trim().toLowerCase().replace(/\s+/g, "-")).filter((t) => t.length > 1 && t.length <= 30))].slice(0, 8),
      ),
    declaration: z.array(z.string()),
  })
  .refine((v) => PROJECT_DECLARATION.every((d) => v.declaration.includes(d.key)), {
    message: "Bekreft at du kan dele dette",
    path: ["declaration"],
  });

export type ProjectInput = z.infer<typeof projectSchema>;

export function formValues(formData: FormData) {
  const values: Record<string, string | string[]> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string" || key.startsWith("$") || key === "password" || key === "nettsted") continue;
    if (key === "terms" || key === "declaration") {
      values[key] = [...((values[key] as string[]) ?? []), value];
    } else values[key] = value;
  }
  return values;
}
