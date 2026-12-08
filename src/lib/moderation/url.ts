import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import type { ModerationFlag } from "@/lib/db/schema";

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rebrand.ly",
  "cutt.ly",
  "shorturl.at",
  "rb.gy",
  "tiny.cc",
  "s.id",
  "v.gd",
]);

function blockedDomains(): string[] {
  return (process.env.BLOCKED_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
    const u = new URL(withScheme);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

/** Sjekker selve lenken (ikke innholdet). Kjøres før lagring og ved hver moderering. */
export function screenUrl(url: string, label = "Prosjektlenke"): ModerationFlag[] {
  const flags: ModerationFlag[] = [];
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return [{ code: "ugyldig-lenke", severity: "block", label: `${label} er ugyldig`, evidence: url, source: "lenke" }];
  }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");

  if (u.protocol !== "https:" && u.protocol !== "http:") {
    flags.push({ code: "ugyldig-protokoll", severity: "block", label: `${label} må starte med https://`, evidence: url, source: "lenke" });
  }
  if (u.username || u.password) {
    flags.push({ code: "lenke-med-passord", severity: "block", label: `${label} inneholder brukernavn eller passord`, source: "lenke" });
  }
  if (isIP(host.replace(/^\[|\]$/g, ""))) {
    flags.push({ code: "ip-adresse", severity: "review", label: `${label} peker til en IP-adresse i stedet for et domene`, evidence: host, source: "lenke" });
  }
  if (host === "localhost" || /\.(local|internal|lan|home|localhost)$/.test(host)) {
    flags.push({ code: "intern-adresse", severity: "block", label: `${label} peker til en intern adresse`, evidence: host, source: "lenke" });
  }
  if (SHORTENERS.has(host)) {
    flags.push({ code: "lenkeforkorter", severity: "review", label: `${label} bruker en lenkeforkorter som skjuler målet`, evidence: host, source: "lenke" });
  }
  if (host.split(".").some((part) => part.startsWith("xn--"))) {
    flags.push({ code: "punycode", severity: "review", label: `${label} bruker et internasjonalisert domene (mulig forveksling)`, evidence: host, source: "lenke" });
  }
  if (u.protocol === "http:") {
    flags.push({ code: "uten-https", severity: "info", label: `${label} bruker ikke HTTPS`, evidence: host, source: "lenke" });
  }
  const blocked = blockedDomains().find((d) => host === d || host.endsWith(`.${d}`));
  if (blocked) {
    flags.push({ code: "blokkert-domene", severity: "block", label: `${label} peker til et blokkert domene`, evidence: host, source: "lenke" });
  }
  return flags;
}

/** True for adresser vi aldri skal hente fra serveren (SSRF-vern). */
export function isPrivateAddress(ip: string): boolean {
  const v = isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  if (v === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1") return true;
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(lower) || lower.startsWith("64:ff9b:") || lower.startsWith("2001:db8");
  }
  return true;
}

export async function assertPublicHost(hostname: string): Promise<void> {
  if (process.env.UNSAFE_ALLOW_PRIVATE_SCAN_TARGETS === "1" && process.env.VERCEL !== "1") return; // kun for lokal testing
  const host = hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true, verbatim: true });
  if (!addresses.length) throw new Error("Fant ingen adresse for domenet");
  for (const a of addresses) {
    if (isPrivateAddress(a.address)) throw new Error("Domenet peker til en privat eller reservert adresse");
  }
}
