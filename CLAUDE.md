# KI-startsiden – arbeidsform

Målet: den naturlige landings- og publiseringssiden for KI-prosjekter i Norge, med Johns egne
prosjekter og andres. Hvert prosjekt sendes inn med en etisk og rettslig erklæring, kontrolleres
automatisk før publisering og overvåkes videre. Live på https://kistartsiden-sigma.vercel.app
(flyttes til https://kistartsiden.no). `main` publiseres automatisk av Vercel.

Stakk: Next.js 16 (App Router), React 19, Postgres med Drizzle, Tailwind v4, GSAP og Lenis,
Vercel (hosting og cron). Les `README.md` før større endringer, og `docs/design-brief.md` før
designendringer.

## Filstruktur

```
src/app/              sider (norske URL-er) og server actions (actions/)
src/app/admin/        modereringskø, prosjektvurdering, brukere
src/app/api/cron/overvak   daglig ny kontroll av publiserte sider (vercel.json)
src/components/       home/ (hero-filmen), motion/ (Lenis + GSAP), forms/, ui/
src/lib/moderation/   rules, patterns, url, page-scan, ai, pipeline
src/lib/guidelines.ts erklæring, vilkår og retningslinjer (versjonert)
src/lib/auth/         passord (scrypt), sesjoner, tilgangskontroll
src/lib/db/schema.ts  Drizzle-skjema; migreringer i drizzle/
tests/                vitest-tester for modereringen
```

## Kommandoer

- Installer: `npm ci`. Lokalt: `cp .env.example .env.local`, `npm run db:migrate`, `npm run dev`
  (http://localhost:3000).
- Sjekk: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Ny migrering etter endring i `schema.ts`: `npm run db:generate`, og commit filene i `drizzle/`.
  Migreringene kjøres ved hver deploy (`vercel-build`), så de skal tåle eksisterende data.

## Moderering og sikkerhet

- Erklæringen lagres med versjon og tidspunkt ved hver innsending og endring. Endres teksten i
  `guidelines.ts`, får den ny versjon.
- Ren kontroll publiseres; mistanke, høyrisiko eller en side som ikke kan hentes, venter på
  moderator. Rapporter og funn ved ny kontroll skjuler prosjektet til det er vurdert.
- Svekk aldri kontrollen for å få et prosjekt ut, heller ikke Johns egne.
- Henting av lenkede sider beholder SSRF-vern, tidsavbrudd og størrelsesgrense.
  `UNSAFE_ALLOW_PRIVATE_SCAN_TARGETS` brukes bare lokalt.
- Brukerdata: scrypt, httpOnly-sesjoner, eksport og sletting (GDPR) skal fortsatt virke.
- Juridiske tekster er et utgangspunkt, ikke juridisk rådgivning. Endringer foreslås for John.

## Regler

- Norsk bokmål, kort og konkret, også i commit-meldinger.
- Be aldri John lime inn nøkler eller passord i chatten. Hemmeligheter (`AUTH_SECRET`,
  `DATABASE_URL`, `ANTHROPIC_API_KEY` m.fl.) ligger i Vercel og committes aldri.
- Foreslå en plan før større endringer, og jobb i små steg.
- Lint, typer, tester og bygg skal passere før commit.
- UI-endringer sjekkes med skjermbilder på 390 og 1280 px.
- Utgående e-post, innsendinger og publisering klargjøres, men sendes av John.
- Jobb på en gren, aldri rett på `main`. Gi John compare-lenken og et gjøremål i `GJOREMAL.md`
  (lag filen med `## Nå` og `## Gjort` hvis den mangler).

## Ferdig betyr

Kjør skillen `ferdig-sjekk` før du sier at noe er ferdig, før du pusher og når en fletting
klargjøres for John: lint, typer, tester, bygg, konfliktmerker, skjermbilder, hemmeligheter,
commit, push og gjøremål.
