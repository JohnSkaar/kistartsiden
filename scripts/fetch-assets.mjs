// Laster ned Higgsfield-ressursene til public/media, slik at de kan serveres fra eget domene.
// Bruk: node scripts/fetch-assets.mjs  – oppdater deretter src/lib/assets.ts til /media/<fil>.
import { mkdir, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const src = await import("../src/lib/assets.ts").catch(() => null);
const list = src?.assets ? Object.entries(src.assets) : [];
if (!list.length) {
  console.error("Kjør med en TypeScript-loader (f.eks. `npx tsx scripts/fetch-assets.mjs`).");
  process.exit(1);
}
await mkdir("public/media", { recursive: true });
for (const [name, url] of list) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  const file = `${name}-${basename(new URL(url).pathname)}`;
  await writeFile(`public/media/${file}`, Buffer.from(await res.arrayBuffer()));
  console.log(`✓ ${name} → /media/${file}`);
}
