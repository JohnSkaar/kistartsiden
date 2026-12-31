# KI-startsiden

En åpen startside der alle kan vise fram nye KI-prosjekter. Hvert prosjekt kommer med en etisk og rettslig erklæring og kontrolleres automatisk før det publiseres. Ved mistanke om brudd på retningslinjene venter publiseringen på en moderator, og publiserte sider overvåkes videre.

**Stack:** Next.js 16 (App Router) · React 19 · Postgres (Drizzle ORM) · Tailwind CSS v4 · GSAP + Lenis · Vercel (hosting, cron)

---

## Funksjoner

| Område | Hva som finnes |
| --- | --- |
| **Brukere** | Registrering med bekreftelse av alder, vilkår og personvern (versjonert), innlogging med sikre sesjoner (scrypt, httpOnly-cookie), glemt passord og e-postbekreftelse når e-post er satt opp, sletting av bruker og nedlasting av egne data (GDPR art. 15/17/20). |
| **Innsending** | Skjema med tittel, beskrivelse, lenker, kategori, KI-modeller, datakilder, lisens, personopplysninger og høyrisikoområde (KI-forordningen vedlegg III), pluss en erklæring med 8 punkter. Erklæringen lagres med versjon og tidspunkt ved hver innsending og endring. |
| **Automatisk kontroll** | Regelbasert screening av tekst (gyldige fødselsnumre, kortnumre og kontonumre, forbudt KI-praksis etter art. 5, avkledning/deepfake, skadevare, opphavsrett, hat, spam, umerket høyrisiko), lenkesjekk (interne adresser, lenkeforkortere, punycode, blokkerte domener) og trygg henting av den lenkede siden (SSRF-vern, tidsavbrudd, størrelsesgrense). Valgfri KI-vurdering med Claude. |
| **Publisering** | Ren kontroll → publiseres automatisk. Mistanke, høyrisiko eller en side som ikke kan hentes → *venter på manuell vurdering*. `MODERATION_MODE=strict` gjør at alt krever godkjenning. |
| **Overvåking** | Daglig cron-jobb kontrollerer publiserte sider på nytt. Endret innhold med funn → prosjektet skjules til det er vurdert. Kontroller som har blitt hengende, fullføres. |
| **Rapportering** | Alle kan rapportere innhold. Ved flere rapporter (færre ved alvorlige grunner) skjules prosjektet til en moderator har sett på det. |
| **Moderering** | Kø med risikopoeng og funn, detaljside med KI-vurdering, erklæringer, rapporter og hendelseslogg. Godkjenn, avvis eller skjul med begrunnelse (sendes på e-post), kjør ny kontroll, sperr brukere. |

## Sett opp på Vercel (ca. 10 minutter)

1. **Importer repoet.** På [vercel.com](https://vercel.com): *Add New → Project → Import* `JohnSkaar/kistartsiden`. Rammeverk oppdages automatisk. Ikke trykk *Deploy* før steg 2–3 er gjort.
2. **Lag databasen.** I prosjektet: *Storage → Create Database → Neon (Postgres)*, velg region **Frankfurt** og koble den til prosjektet. Da settes `DATABASE_URL` automatisk. Settes bare `POSTGRES_URL`, fungerer det også.
3. **Legg inn miljøvariabler** under *Settings → Environment Variables* (se `.env.example`):
   - `AUTH_SECRET`: tilfeldig streng (`openssl rand -base64 32`)
   - `CRON_SECRET`: tilfeldig streng
   - `ADMIN_EMAILS`: e-posten din (du blir moderator når du registrerer deg med den)
   - `NEXT_PUBLIC_SITE_URL=https://kistartsiden.no`, `CONTACT_EMAIL`, `ORG_NAME`
   - Valgfritt: `ANTHROPIC_API_KEY` for KI-moderering, og `RESEND_API_KEY` + `MAIL_FROM` for e-post, `CF_BEACON_TOKEN` for besøksstatistikk
4. **Deploy.** Byggesteget (`npm run vercel-build`) kjører databasemigreringene før `next build`.
5. **Domene.** *Settings → Domains → Add* `kistartsiden.no` (og gjerne `www.kistartsiden.no`). Legg inn DNS-postene Vercel viser hos domeneregistraren.
6. **Bli moderator.** Gå til `/registrer` og registrer deg med e-posten fra `ADMIN_EMAILS`. Modereringskøen ligger på `/admin`.

> **Overvåkingsfrekvens:** På Vercel Hobby kan cron kjøre én gang i døgnet (`vercel.json`). Med Pro kan du endre `schedule` til f.eks. `0 * * * *` for hver time.
> Nye innsendinger kontrolleres uansett med en gang, og ikke bare av cron-jobben.

## Lokal utvikling

```bash
npm install
cp .env.example .env.local      # fyll inn DATABASE_URL m.m.
npm run db:migrate
npm run dev                     # http://localhost:3000
```

Nyttige kommandoer: `npm test` (enhetstester for modereringen), `npm run lint`, `npm run typecheck`, `npm run db:generate` (ny migrering etter endring i `src/lib/db/schema.ts`).

Kjør overvåkingen manuelt:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/overvak
```

## Hvor ting ligger

```
src/
├── app/                    Sider (norske URL-er) og server actions
│   ├── actions/            auth, prosjekter, moderering, konto
│   ├── admin/              modereringskø, prosjektvurdering, brukere
│   └── api/cron/overvak    overvåkingsjobben
├── components/
│   ├── home/               HeroFilm (scroll-scrub), Manifest, Slik fungerer det, avslutning
│   ├── motion/             SmoothScroll (Lenis ⇄ GSAP), Reveal, RevealText
│   └── forms/ ui/
└── lib/
    ├── guidelines.ts       Erklæringer, vilkår og retningslinjer (versjonert)
    ├── moderation/         rules, patterns, url, page-scan, ai, pipeline
    ├── auth/               passord (scrypt), sesjoner, tilgangskontroll
    └── db/                 Drizzle-skjema og tilkobling
```

## Design

Designet er laget etter en *brief → nøkkelbilder → bevegelse*-metode (se [`docs/design-brief.md`](docs/design-brief.md)). Hero-filmen og bildene er laget med Higgsfield. Bevegelsesarkitekturen følger [MuhammedAlii/high-end](https://github.com/MuhammedAlii/high-end): Lenis og ScrollTrigger på én GSAP-klokke, scoped `useGSAP`, `matchMedia` for mobil og redusert bevegelse, og maskerte SplitText-avsløringer. Koden er skrevet på nytt for dette prosjektet.

Mediefilene ligger på Higgsfields CDN (`src/lib/assets.ts`). Bildene optimaliseres og mellomlagres av Vercel. Vil du ha alt på eget domene, kjør `npm run assets:fetch` og pek `assets.ts` til `/media/…`.

## Juridisk merknad

Tekstene i vilkår, personvernerklæring, retningslinjer og erklæringer er et faglig gjennomarbeidet utgangspunkt (GDPR, personopplysningsloven, åndsverkloven og EUs KI-forordning). De er ikke juridisk rådgivning, og de bør gjennomgås av jurist eller personvernombud før tjenesten åpnes for allmennheten. Fyll ut `ORG_NAME` og `CONTACT_EMAIL` med den som faktisk er behandlingsansvarlig.
