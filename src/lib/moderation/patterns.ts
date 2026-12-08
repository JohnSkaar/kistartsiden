/** Validering av norske identifikatorer og kortnumre, slik at vi ikke flagger tilfeldige tall. */

/** Sjekker kontrollsifrene i et norsk fødselsnummer eller D-nummer (11 siffer). */
export function isValidNorwegianNationalId(input: string): boolean {
  const d = input.replace(/\D/g, "");
  if (d.length !== 11) return false;
  const n = d.split("").map(Number);

  let day = n[0] * 10 + n[1];
  let month = n[2] * 10 + n[3];
  if (day > 40) day -= 40; // D-nummer
  if (month > 80) month -= 80; // syntetiske testnumre (Skatteetaten)
  else if (month > 40) month -= 40; // H-nummer / syntetiske
  if (day < 1 || day > 31 || month < 1 || month > 12) return false;

  const w1 = [3, 7, 6, 1, 8, 9, 4, 5, 2];
  const w2 = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const k = (weights: number[]) => {
    const sum = weights.reduce((acc, w, i) => acc + w * n[i], 0);
    const r = 11 - (sum % 11);
    return r === 11 ? 0 : r;
  };
  const k1 = k(w1);
  if (k1 === 10 || k1 !== n[9]) return false;
  const k2 = k(w2);
  if (k2 === 10 || k2 !== n[10]) return false;
  return true;
}

/** Luhn-sjekk for betalingskortnumre (13–19 siffer). */
export function isLuhnValid(input: string): boolean {
  const d = input.replace(/\D/g, "");
  if (d.length < 13 || d.length > 19) return false;
  if (/^(\d)\1+$/.test(d)) return false;
  let sum = 0;
  let double = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let v = Number(d[i]);
    if (double) {
      v *= 2;
      if (v > 9) v -= 9;
    }
    sum += v;
    double = !double;
  }
  return sum % 10 === 0;
}

/** MOD11-sjekk for norske kontonumre (11 siffer, ofte skrevet 1234.56.78903). */
export function isValidNorwegianAccount(input: string): boolean {
  const d = input.replace(/\D/g, "");
  if (d.length !== 11) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((acc, w, i) => acc + w * Number(d[i]), 0);
  const r = 11 - (sum % 11);
  const control = r === 11 ? 0 : r;
  return control !== 10 && control === Number(d[10]);
}

export function findNationalIds(text: string): string[] {
  const hits: string[] = [];
  for (const m of text.matchAll(/(?<!\d)(\d{6})[\s.-]?(\d{5})(?!\d)/g)) {
    const candidate = m[1] + m[2];
    if (isValidNorwegianNationalId(candidate)) hits.push(m[0]);
  }
  return hits;
}

export function findCardNumbers(text: string): string[] {
  const hits: string[] = [];
  for (const m of text.matchAll(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g)) {
    if (isLuhnValid(m[0])) hits.push(m[0]);
  }
  return hits;
}

export function findAccountNumbers(text: string): string[] {
  const hits: string[] = [];
  for (const m of text.matchAll(/(?<!\d)\d{4}[ .]\d{2}[ .]\d{5}(?!\d)/g)) {
    if (isValidNorwegianAccount(m[0])) hits.push(m[0]);
  }
  return hits;
}

export function findEmails(text: string): string[] {
  return [...text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((m) => m[0]);
}

export function findPhoneNumbers(text: string): string[] {
  return [...text.matchAll(/(?<![\d])(?:\+47[\s-]?)?[2-9]\d{1}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/g)]
    .map((m) => m[0])
    .filter((p) => p.replace(/\D/g, "").length >= 8);
}

/** Maskerer det meste av et funn, slik at moderatoren ser at noe er funnet uten å spre det videre. */
export function mask(value: string): string {
  const v = value.trim();
  if (v.length <= 4) return "****";
  return v.slice(0, 2) + "•".repeat(Math.max(3, v.length - 4)) + v.slice(-2);
}
