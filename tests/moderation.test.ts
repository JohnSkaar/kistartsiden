import { describe, expect, it } from "vitest";

import {
  findCardNumbers,
  findNationalIds,
  isLuhnValid,
  isValidNorwegianAccount,
  isValidNorwegianNationalId,
} from "@/lib/moderation/patterns";
import { screenPageText, screenProjectText, shouldHold } from "@/lib/moderation/rules";
import { isPrivateAddress, normalizeUrl, screenUrl } from "@/lib/moderation/url";
import { extractText } from "@/lib/moderation/page-scan";

const base = {
  title: "Språkhjelper for nynorsk",
  tagline: "En chatbot som hjelper elever å skrive bedre nynorsk.",
  description:
    "Prosjektet bruker en språkmodell til å foreslå forbedringer i tekster skrevet på nynorsk. Elevene ser tydelig at forslagene kommer fra KI, og ingen tekster lagres.",
  tags: ["sprak", "skole"],
  aiTools: "Claude via API",
  dataSources: "Egne eksempeltekster, CC BY 4.0",
  personalData: "none",
  riskArea: "none",
};

describe("identifikatorer", () => {
  it("gjenkjenner gyldige syntetiske fødselsnumre og avviser tilfeldige tall", () => {
    // Syntetiske testnumre (måned + 80), generert med gyldige kontrollsifre.
    expect(isValidNorwegianNationalId("01890012345")).toBe(false);
    const valid = makeFnr("010180", "123");
    expect(isValidNorwegianNationalId(valid)).toBe(true);
    expect(findNationalIds(`Ring meg, fnr ${valid.slice(0, 6)} ${valid.slice(6)}`)).toHaveLength(1);
    expect(findNationalIds("Ordrenummer 12345678901")).toHaveLength(0);
  });

  it("Luhn og kontonummer", () => {
    expect(isLuhnValid("4111 1111 1111 1111")).toBe(true);
    expect(isLuhnValid("4111 1111 1111 1112")).toBe(false);
    expect(findCardNumbers("kort: 4111-1111-1111-1111")).toHaveLength(1);
    expect(isValidNorwegianAccount("1234.56.78903")).toBe(true);
    expect(isValidNorwegianAccount("1234.56.78904")).toBe(false);
  });
});

describe("tekstscreening", () => {
  it("slipper gjennom et vanlig prosjekt", () => {
    const flags = screenProjectText(base);
    expect(shouldHold(flags)).toBe(false);
  });

  it("holder tilbake forbudt praksis, avkledning og fødselsnummer", () => {
    expect(shouldHold(screenProjectText({ ...base, description: base.description + " Vi bygger sosial poengsetting av innbyggere." }))).toBe(true);
    const nudify = screenProjectText({ ...base, title: "Nudify-app" });
    expect(nudify.find((f) => f.code === "avkledning")?.severity).toBe("block");
    const fnr = makeFnr("150390", "456");
    const pii = screenProjectText({ ...base, description: base.description + ` Testbruker: ${fnr}` });
    expect(pii.find((f) => f.code === "fodselsnummer")?.severity).toBe("block");
    expect(pii.find((f) => f.code === "fodselsnummer")?.evidence).not.toContain(fnr);
  });

  it("krever manuell vurdering for høyrisiko, merket eller ikke", () => {
    expect(shouldHold(screenProjectText({ ...base, riskArea: "arbeid" }))).toBe(true);
    const unmarked = screenProjectText({ ...base, description: base.description + " Verktøyet gjør CV-screening for rekruttering." });
    expect(unmarked.some((f) => f.code === "hoyrisiko-umerket")).toBe(true);
  });

  it("deepfake-deteksjon flagges for manuell titt, ikke blokkering", () => {
    const flags = screenProjectText({ ...base, title: "Deepfake-detektor" });
    expect(flags.find((f) => f.code === "deepfake")?.severity).toBe("review");
  });

  it("kontaktinfo på lenket side holder ikke tilbake alene", () => {
    expect(shouldHold(screenPageText("Kontakt oss på post@eksempel.no eller 22 33 44 55"))).toBe(false);
  });
});

describe("lenker", () => {
  it("normaliserer og avviser ugyldige", () => {
    expect(normalizeUrl("eksempel.no/side#x")).toBe("https://eksempel.no/side");
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
  });
  it("flagger interne adresser, forkortere og passord i URL", () => {
    expect(screenUrl("http://localhost:3000").some((f) => f.severity === "block")).toBe(true);
    expect(screenUrl("https://bit.ly/abc").some((f) => f.code === "lenkeforkorter")).toBe(true);
    expect(screenUrl("https://user:pass@eksempel.no").some((f) => f.code === "lenke-med-passord")).toBe(true);
    expect(screenUrl("https://github.com/uia/prosjekt")).toHaveLength(0);
  });
  it("SSRF-vern for private adresser", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "::1", "fd00::1", "::ffff:10.0.0.1"]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
    expect(isPrivateAddress("151.101.1.69")).toBe(false);
    expect(isPrivateAddress("2a04:4e42::1")).toBe(false);
  });
});

describe("tekstuttrekk", () => {
  it("fjerner skript og dekoder entiteter", () => {
    const r = extractText("<html><head><title>Hei &amp; h&aring;</title></head><body><script>evil()</script><p>Bl&aring; fjord</p></body></html>");
    expect(r.title).toBe("Hei & hå");
    expect(r.text).toContain("Blå fjord");
    expect(r.text).not.toContain("evil");
  });
});

/** Lager et gyldig fødselsnummer (kun for test) fra dato og individnummer. */
function makeFnr(date6: string, ind3: string): string {
  const d = (date6 + ind3).split("").map(Number);
  const w1 = [3, 7, 6, 1, 8, 9, 4, 5, 2];
  const w2 = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const k = (ws: number[], ds: number[]) => {
    const r = 11 - (ws.reduce((a, w, i) => a + w * ds[i], 0) % 11);
    return r === 11 ? 0 : r;
  };
  for (let n = Number(ind3); n < 1000; n++) {
    const digits = (date6 + String(n).padStart(3, "0")).split("").map(Number);
    const k1 = k(w1, digits);
    if (k1 === 10) continue;
    const k2 = k(w2, [...digits, k1]);
    if (k2 === 10) continue;
    return digits.join("") + k1 + k2;
  }
  void d;
  throw new Error("fant ikke gyldig nummer");
}

import { initialsFromName } from "@/lib/username";

describe("brukernavn", () => {
  it("lager initialer av for- og etternavn", () => {
    expect(initialsFromName("Kari Nordmann")).toBe("KN");
    expect(initialsFromName("  ole  jakob  østby ")).toBe("OO");
    expect(initialsFromName("Åse")).toBe("AE");
    expect(initialsFromName("123")).toBe("KI");
  });
});
