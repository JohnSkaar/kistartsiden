import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { projects, projectScreenshots } from "@/lib/db/schema";
import { isPrivateAddress } from "@/lib/moderation/url";

const VIEWPORT = { width: 1280, height: 800 };

export function screenshotsEnabled() {
  return process.env.SCREENSHOTS !== "off";
}

async function launchBrowser() {
  const puppeteer = (await import("puppeteer-core")).default;
  const localChrome = process.env.CHROME_EXECUTABLE_PATH;
  if (localChrome) {
    return puppeteer.launch({
      executablePath: localChrome,
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--no-proxy-server", "--hide-scrollbars"],
    });
  }
  // På Vercel: en komprimert Chromium som pakkes ut ved første kall.
  const chromium = (await import("@sparticuz/chromium")).default;
  return puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
}

function blockedSubrequest(raw: string) {
  try {
    const u = new URL(raw);
    if (u.protocol === "data:" || u.protocol === "blob:") return false;
    if (u.protocol !== "https:" && u.protocol !== "http:") return true;
    if (process.env.UNSAFE_ALLOW_PRIVATE_SCAN_TARGETS === "1" && process.env.VERCEL !== "1") return false;
    const host = u.hostname.replace(/^\[|\]$/g, "");
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) return true;
    return /^[\d.]+$|:/.test(host) && isPrivateAddress(host);
  } catch {
    return true;
  }
}

async function capture(url: string): Promise<Buffer | null> {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setViewport({ ...VIEWPORT, deviceScaleFactor: 1 });
    await page.setUserAgent(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36 KI-startsiden-forhandsvisning",
    );
    await page.setRequestInterception(true);
    page.on("request", (req) => (blockedSubrequest(req.url()) ? req.abort() : req.continue()));
    await page.goto(url, { waitUntil: "networkidle2", timeout: 20_000 }).catch(() => undefined);
    await new Promise((r) => setTimeout(r, 1200)); // la animasjoner og fonter lande
    const shot = await page.screenshot({ type: "webp", quality: 62 });
    return Buffer.from(shot);
  } finally {
    await browser.close().catch(() => undefined);
  }
}

// Ett skjermbilde om gangen per instans, så minnet holder også når overvåkingen går i parallell.
let queue: Promise<unknown> = Promise.resolve();

/** Tar skjermbilde av prosjektets side og lagrer det. Feil er ikke kritiske – kortet faller da tilbake til et generert omslag. */
export function refreshScreenshot(projectId: string, url: string): Promise<boolean> {
  if (!screenshotsEnabled()) return Promise.resolve(false);
  const run = queue.then(async () => {
    try {
      const image = await capture(url);
      if (!image || image.length < 2000) return false;
      const now = new Date();
      await db
        .insert(projectScreenshots)
        .values({ projectId, image, contentType: "image/webp", takenAt: now })
        .onConflictDoUpdate({ target: projectScreenshots.projectId, set: { image, contentType: "image/webp", takenAt: now } });
      await db.update(projects).set({ screenshotAt: now }).where(eq(projects.id, projectId));
      return true;
    } catch (err) {
      console.error("Skjermbilde feilet", url, err instanceof Error ? err.message : err);
      return false;
    }
  });
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Selvreparerende: publiserte prosjekter uten bilde får det tatt i bakgrunnen første gang
 * de vises i en oversikt (maks to per visning, og ett forsøk per prosjekt i halvtimen).
 */
export async function backfillMissingScreenshots(items: { id: string; url: string; screenshotAt: Date | null }[]) {
  if (!screenshotsEnabled()) return;
  const { rateLimit } = await import("@/lib/rate-limit");
  for (const p of items.filter((i) => !i.screenshotAt).slice(0, 2)) {
    if (await rateLimit(`skjermbilde:${p.id}`, 1, 1800)) await refreshScreenshot(p.id, p.url);
  }
}
