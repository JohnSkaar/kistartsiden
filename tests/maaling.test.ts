import { describe, expect, it } from "vitest";

import { erEgetDomene, kanMaales, trygtOpphav } from "@/lib/maaling";

describe("måling", () => {
  it("teller bare åpne sider", () => {
    for (const s of ["/", "/prosjekter", "/prosjekter/norges-dialekter", "/om", "/personvern/"]) expect(kanMaales(s), s).toBe(true);
    for (const s of ["/tilbakestill-passord/abc", "/bekreft-epost/abc", "/meldinger/js1", "/medlem/js1", "/admin", "/admin/prosjekter/1", "/konto", "/mine-prosjekter/1/rediger", "/logg-inn", "/glemt-passord"])
      expect(kanMaales(s), s).toBe(false);
  });

  it("teller ikke når forrige side var en lukket side hos oss", () => {
    const o = "https://www.kistartsiden.no";
    expect(trygtOpphav(`${o}/tilbakestill-passord/abc`, o)).toBe(false);
    expect(trygtOpphav(`${o}/prosjekter`, o)).toBe(true);
    expect(trygtOpphav("https://haalandtracker.no/", o)).toBe(true);
    expect(trygtOpphav("", o)).toBe(true);
  });

  it("teller bare det ekte domenet", () => {
    expect(erEgetDomene("www.kistartsiden.no")).toBe(true);
    expect(erEgetDomene("kistartsiden-sigma.vercel.app")).toBe(false);
  });
});
