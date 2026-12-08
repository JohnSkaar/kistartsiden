# Designbrief: KI-startsiden

Arbeidsmetoden er *brief → motion*: briefen bestemmer metaforen, metaforen gir nøkkelbilder, og nøkkelbildene gir bevegelsen. Først låses start- og sluttbildet, så genereres filmen mellom dem. Til slutt bestemmes hvordan scrollingen styrer den.

## 1. Brief

| | |
| --- | --- |
| **Produkt** | En åpen startside der alle kan publisere KI-prosjekter, med etisk og rettslig kontroll før publisering. |
| **Publikum** | Studenter, forskere, gründere og hobbyutviklere i Norge, og alle som er nysgjerrige på hva de lager. |
| **Følelse** | Trygt, åpent, nordisk, håpefullt. Ikke teknologi-blått og ikke «robot». |
| **Påstand** | *Hvert prosjekt er et lys. Sammen blir de et nettverk.* |
| **Metafor** | En fjord om natten. Små lys tennes langs land (prosjektene), tynne lystråder knytter dem sammen (fellesskapet), og morgengryet kommer (startsiden). Fyrtårnet står for kontroll og omtanke. |

## 2. Visuelt system

- **Palett fra filmen:** ink `#070B12`, night `#0C1322`, fjord `#142238`, amber `#FFB25C` (lysene), aurora `#5EF0C8` (nettverket), rose `#F29C94` (morgengry) og paper `#F3EFE6` (tekst).
- **Typografi:** Instrument Serif (overskrifter, kursiv for det som «lyser») og Geist Sans/Mono (brødtekst og metadata).
- **Prosjektomslag:** genereres fra prosjektets navn som et eget lille stjernebilde. Det gir ingen opplastede bilder å moderere og et gjenkjennelig uttrykk.

## 3. Bevegelsesspråk

- Easing `cubic-bezier(0.16, 1, 0.3, 1)` med varighet rundt 1,1 s og stagger 0,08–0,1 s.
- Tekst avsløres linje for linje bak masker. Manifestet tennes ord for ord i takt med scrollingen.
- **Scroll = tidslinje:** på store skjermer styrer scrollingen hero-filmen fra natt til morgengry. «Slik fungerer det» er en festet horisontal fortelling. Løpebåndet nederst får fart av scroll-hastigheten.
- Mobil får en lett versjon av filmen som spilles én gang. Ved redusert bevegelse vises bare stillbilder.

## 4. Nøkkelbilder og film (Higgsfield)

| Ressurs | Modell | Innstillinger |
| --- | --- | --- |
| Nøkkelbilde A: natt | gpt_image_2_6 | 16:9 |
| Nøkkelbilde B: morgengry | gpt_image_2_6 | 16:9, med A som referanse |
| Lykt, robåt, fyrtårn | gpt_image_2_6 | 4:5 |
| Hero-film A → B | Cinema Studio Video 3.0 | 10 s, 720p, uten lyd, startbilde A, sluttbilde B |

**Filmprompt:** «One continuous, slow, perfectly steady forward glide just above the mirror-still water of the Norwegian fjord, no cuts. As the camera drifts toward the horizon, more tiny warm amber lights ignite one by one along the shorelines and just above the water, then thin threads of soft aurora-teal light draw themselves between them, weaving a delicate glowing network mirrored in the water, while night slowly turns to dawn …»

**Koding for scroll-scrubbing:** `libx264 -crf 23 -g 8 -keyint_min 8 -bf 0 -movflags +faststart` gir 1280×720 og ca. 3,8 MB. Mobilversjonen er 854×480 og ca. 0,6 MB. Delingsbildet (1200×630) er satt sammen av sluttbildet.

Forbruk: ca. 54 Higgsfield-kreditter.
