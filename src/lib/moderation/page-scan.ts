import { createHash } from "node:crypto";

import type { ModerationFlag } from "@/lib/db/schema";

import { screenPageText } from "./rules";
import { assertPublicHost } from "./url";

const MAX_BYTES = 1_500_000;
const MAX_REDIRECTS = 4;
const TIMEOUT_MS = 9_000;
const USER_AGENT = "KI-startsiden-kontroll/1.0 (+https://kistartsiden.no/retningslinjer)";

export type PageScan = {
  ok: boolean;
  finalUrl?: string;
  status?: number;
  title?: string;
  description?: string;
  text: string;
  hash?: string;
  error?: string;
  flags: ModerationFlag[];
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  aring: "å",
  Aring: "Å",
  aelig: "æ",
  AElig: "Æ",
  oslash: "ø",
  Oslash: "Ø",
};

function decodeEntities(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e] ?? m;
  });
}

export function extractText(html: string) {
  const title = decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "");
  const description = decodeEntities(
    html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
      html.match(/<meta[^>]+property=["']og:description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
      "",
  );
  const body = html
    .replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|section|article|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decodeEntities(body)
    .replace(/[ \t\f\v\r]+/g, " ")
    .replace(/\n\s*/g, "\n")
    .trim()
    .slice(0, 40_000);
  return { title, description, text };
}

async function readLimited(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      chunks.push(value.slice(0, value.byteLength - (total - MAX_BYTES)));
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));
}

/**
 * Henter den lenkede siden trygt: bare offentlige adresser, maks fire omdirigeringer,
 * tidsavbrudd og størrelsesgrense. Hver omdirigering sjekkes på nytt.
 */
export async function scanPage(url: string): Promise<PageScan> {
  let current = url;
  try {
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      const u = new URL(current);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Ugyldig protokoll");
      await assertPublicHost(u.hostname);

      const res = await fetch(u, {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml,text/plain;q=0.8,*/*;q=0.1" },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) throw new Error(`Omdirigering uten mål (${res.status})`);
        current = new URL(location, u).toString();
        continue;
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (!res.ok) {
        return { ok: false, finalUrl: current, status: res.status, text: "", error: `Siden svarte med status ${res.status}`, flags: [] };
      }
      if (!/text\/html|application\/xhtml|text\/plain/i.test(contentType)) {
        return {
          ok: true,
          finalUrl: current,
          status: res.status,
          text: "",
          hash: createHash("sha256").update(`${contentType}|${res.headers.get("content-length") ?? ""}`).digest("hex"),
          flags: [{ code: "ikke-html", severity: "info", label: `Lenken peker til ${contentType || "ukjent innhold"}, ikke en nettside`, source: "nettside" }],
        };
      }

      const html = await readLimited(res);
      const { title, description, text } = extractText(html);
      const combined = [title, description, text].join("\n");
      const hash = createHash("sha256").update(combined.replace(/\s+/g, " ")).digest("hex");
      const flags = screenPageText(combined);
      if (new URL(current).hostname !== new URL(url).hostname) {
        flags.push({
          code: "omdirigert",
          severity: "info",
          label: "Lenken sender videre til et annet domene",
          evidence: new URL(current).hostname,
          source: "nettside",
        });
      }
      return { ok: true, finalUrl: current, status: res.status, title, description, text, hash, flags };
    }
    throw new Error("For mange omdirigeringer");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, finalUrl: current, text: "", error: message, flags: [] };
  }
}
