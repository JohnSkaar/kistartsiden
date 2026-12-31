-- Språkvask av de tre første prosjektene (Johns egne). Hvert felt rettes bare hvis
-- skrivefeilen fortsatt står der, så nyere endringer ikke overskrives. Adressene (slug) er uendret.
UPDATE "projects" SET "title" = '3D-koiemiljø' WHERE "slug" = '3d-koimiljo' AND "title" = '3D koimiljø';
--> statement-breakpoint
UPDATE "projects" SET "tagline" = '3D-miljø fra en koie i norsk natur' WHERE "slug" = '3d-koimiljo' AND "tagline" = '3D miljø fra koie i norsk natur';
--> statement-breakpoint
UPDATE "projects" SET "description" = 'Et enkelt 3D-miljø som simulerer en koie med utsikt mot norsk natur. Koia ligger i Innerdalen, med realistisk solbane og utsikt og lys som endrer seg gjennom døgnet.' WHERE "slug" = '3d-koimiljo' AND "description" LIKE 'Et enkelt 3D miljø som simulerer en koie%';
--> statement-breakpoint
UPDATE "projects" SET "title" = 'Erling Braut Haalands ekstreme rekorder oppsummert' WHERE "slug" = 'erling-braut-haaland-sine-ekstreme-rekorder-oppsummert' AND "title" = 'Erling Braut Haaland sine ekstreme rekorder oppsummert';
--> statement-breakpoint
UPDATE "projects" SET "tagline" = 'Denne siden følger og viser Haalands meritter og rekorder.' WHERE "slug" = 'erling-braut-haaland-sine-ekstreme-rekorder-oppsummert' AND "tagline" = 'Denne siden følger og viser Haaland sine meritter og rekorder.';
--> statement-breakpoint
UPDATE "projects" SET "description" = 'Haalands prestasjoner er helt i verdensklasse. Her kan du følge plasseringene hans og jakten på rekorder, både på landslaget, i Premier League og i Champions League. Han klatrer stadig mot nye høyder.' WHERE "slug" = 'erling-braut-haaland-sine-ekstreme-rekorder-oppsummert' AND "description" LIKE '%Premiere league%mpt%';
--> statement-breakpoint
UPDATE "projects" SET "tags" = array_replace("tags", 'forball', 'fotball') WHERE "slug" = 'erling-braut-haaland-sine-ekstreme-rekorder-oppsummert' AND 'forball' = ANY("tags");
--> statement-breakpoint
UPDATE "projects" SET "tagline" = 'En samleside med interaktive kart over norske dialekter og lydopptak fra åpne databaser.' WHERE "slug" = 'norges-dialekter' AND "tagline" = 'En samleside med interaktive kart over norske dialekter, med åpne databaser for lydfiler.';
--> statement-breakpoint
UPDATE "projects" SET "description" = 'En side hvor du kan se isoglossene for tjukk l, apokope, palatalisering, bløte konsonanter og mer. Den bruker Nasjonalbibliotekets taledatabase NB Tale og eldre dialektopptak fra LIA ved Universitetet i Oslo. Folk fra hele landet forteller fritt på sin egen dialekt.' WHERE "slug" = 'norges-dialekter' AND "description" LIKE '%apopkope%';
