/**
 * Hvilke sider Cloudflare Web Analytics får telle. Bare åpne sider står her: adressene til
 * meldinger, medlemmer og nytt passord inneholder brukernavn eller koder og skal aldri sendes.
 */
const AAPNE = new Set(["/", "/prosjekter", "/om", "/retningslinjer", "/vilkar", "/personvern", "/registrer"]);

export function kanMaales(sti: string): boolean {
  const s = sti.replace(/\/+$/, "") || "/";
  return AAPNE.has(s) || /^\/prosjekter\/[^/]+$/.test(s);
}

/** Bare det ekte nettstedet telles, ikke forhåndsvisninger på vercel.app og lokal utvikling. */
export function erEgetDomene(vert: string): boolean {
  return vert === "kistartsiden.no" || vert === "www.kistartsiden.no";
}

/** Forrige side sendes med som kilde. Er den en av våre egne lukkede sider, skal besøket ikke telles. */
export function trygtOpphav(referrer: string, origin: string): boolean {
  if (!referrer) return true;
  try {
    const u = new URL(referrer);
    return u.origin !== origin || kanMaales(u.pathname);
  } catch {
    return false;
  }
}
