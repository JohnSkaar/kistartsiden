---
name: ferdig-sjekk
description: Sjekkliste før du sier at arbeid er ferdig, før du pusher, og når du klargjør en fletting for John. Kjører npm run lint, typecheck, npm test og npm run build, ser etter konfliktmerker, tar skjermbilder på 390 og 1280 px, ser etter hemmeligheter i diffen, sjekker migreringer, committer, pusher grenen og skriver gjøremål. Bruk den hver gang du er i ferd med å si «ferdig», «klart» eller «pushet».
---

# Ferdig-sjekk for KI-startsiden

Gå gjennom stegene i rekkefølge. Feiler noe: fiks det og begynn på nytt. Si aldri at noe er
ferdig før alle stegene er grønne, og si fra hvis et steg ble hoppet over.

## 1. Lint, typer, tester og bygg

```bash
npm ci          # bare hvis node_modules mangler
npm run lint && npm run typecheck && npm test && NEXT_TELEMETRY_DISABLED=1 npm run build
```

Det samme kjører i CI (`.github/workflows/ci.yml`). Endringer i `src/lib/moderation/` får en
test i `tests/moderation.test.ts`.

## 2. Konfliktmerker

```bash
git grep -nIE --untracked '^(<{7} |>{7} |={7}[[:space:]]*$)' && echo "KONFLIKTMERKER!" || echo "ok"
```

Skal skrive `ok`. En rest av `=======` i en CSS-fil ødela en publisert side i desember 2026.
Sjekk særlig etter at `main` er flettet inn.

## 3. Se på resultatet

Ved UI-endringer: ta skjermbilder på 390 og 1280 px fra Next (file:// virker ikke). Uten
`DATABASE_URL` i `.env.local` virker bare sidene uten databasekall (`/`, `/om`,
`/retningslinjer`, `/vilkar`, `/personvern`); si fra hvis du ikke fikk sett resten.

```bash
npm run build
npx next start -p 3000 &
sleep 5
mkdir -p /tmp/skjerm
cat > /tmp/skjerm.cjs <<'EOF'
const { chromium } = require("playwright");
const [base, ...sider] = process.argv.slice(2);
(async () => {
  const nett = await chromium.launch().catch(() =>
    chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
  for (const bredde of [390, 1280]) {
    const side = await nett.newPage({ viewport: { width: bredde, height: bredde === 390 ? 844 : 800 } });
    side.on("pageerror", (e) => console.log(`FEIL ${bredde}px: ${e.message}`));
    for (const s of sider.length ? sider : ["/"]) {
      await side.goto(base + s, { waitUntil: "networkidle" });
      const fil = `/tmp/skjerm/${bredde}${s.replace(/[^a-z0-9]+/gi, "-")}.png`;
      await side.screenshot({ path: fil, fullPage: true });
      const bred = await side.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      console.log(fil + (bred ? "  (vannrett rulling!)" : ""));
    }
    await side.close();
  }
  await nett.close();
})();
EOF
NODE_PATH=$(npm root -g) node /tmp/skjerm.cjs http://localhost:3000 / /om /retningslinjer
kill %1
```

Åpne bildene (Read-verktøyet) og se etter tekst som overlapper, mobilmenyen, vannrett rulling
på 390 px og at bevegelsen ikke skjuler innhold. `FEIL`-linjer skal ikke finnes. Hero-filmen og
bildene ligger på Higgsfields CDN og kan mangle i et lukket nett. Mangler Playwright:
`npm i -g playwright`.

## 4. Ingen hemmeligheter, trygge migreringer

```bash
git status --short
git diff origin/main | grep -nE '^\+.*(api[_-]?key|secret|token|passord|password|PRIVATE KEY|sk-ant-|ghp_|AKIA|postgres://)'
git diff --name-only origin/main -- src/lib/db drizzle
```

Ingen `.env`, `.env.local`, `*.pem` eller `*.key` skal være med, og `.env.example` skal bare ha
tomme verdier og eksempler. Sjekk hvert treff fra grep. Er `schema.ts` endret, skal det finnes en
ny migrering i `drizzle/` (`npm run db:generate`). Den kjøres ved deploy og må tåle data som
finnes. Ingen endring skal svekke modereringen, SSRF-vernet eller GDPR-funksjonene.

## 5. Commit

Norsk melding: kort første linje om hva, deretter hvorfor. Avslutt meldingen med
attribusjonslinjene økten har gitt deg (`Co-Authored-By: …` og `Claude-Session: …`).
Aldri commit rett på `main`; den publiseres automatisk av Vercel.

## 6. Push grenen

```bash
git push -u origin <gren>
```

Feiler det på nettverk: prøv igjen opptil 4 ganger med 2, 4, 8 og 16 sekunders pause. Aldri
`--force`. Sjekk at CI blir grønn; Vercel lager også en forhåndsvisning av grenen.

## 7. Gjøremål for John

Legg et gjøremål under `## Nå` i `GJOREMAL.md` (lag filen med `## Nå` og `## Gjort` hvis den
mangler), og gi det samme i svaret sammen med compare-lenken. Tavla leser `GJOREMAL.md` fra
`main`, så et flette-gjøremål på grenen vises der først etter flettingen. Format: `[pc]` eller
`[mobil]`, tid, fast `{kistartsiden-…}`-id og nummererte klikk-for-klikk-steg.

Et godt gjøremål:

```
- [ ] [pc] Flett kategori-filter: prosjektene kan filtreres på kategori (5 min) {kistartsiden-flett-filter}
  1. Åpne https://github.com/JohnSkaar/kistartsiden/compare/main...kategori-filter
  2. Trykk **Create pull request**, og **Create pull request** igjen.
  3. Vent til sjekkene er grønne, og trykk **Merge pull request** → **Confirm merge**.
  4. Etter et par minutter: åpne https://kistartsiden-sigma.vercel.app/prosjekter på telefonen,
     velg kategorien **Sport og fritid**, og se at bare prosjekter i den kategorien vises.
```
