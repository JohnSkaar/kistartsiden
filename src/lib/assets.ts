/**
 * Visuelle ressurser laget med Higgsfield (brief → nøkkelbilder → film).
 * Se docs/design-brief.md for briefen og promptene.
 * Vil du heller servere filene fra eget domene: kjør `npm run assets:fetch` og bytt til /media/… under.
 */
const GEN = "https://d8j0ntlcm91z4.cloudfront.net/user_3Ipc1bcrZt27tWpXOoyuXF8Mztc";
const UP = "https://d2ol7oe51mr4n9.cloudfront.net/user_3Ipc1bcrZt27tWpXOoyuXF8Mztc";

export const assets = {
  /** 10 s film, 1280×720, nøkkelbilde hver 8. frame – laget for scroll-scrubbing. */
  heroScrub: `${UP}/567e0286-7d17-4fe6-a747-e4b3885c23d8.mp4`,
  /** Lett versjon (854×480) for mobil og redusert bevegelse. */
  heroMobile: `${UP}/13d60940-9ab4-44e4-a034-f0e45a326d99.mp4`,
  heroPoster: `${UP}/2f4a73c5-d15a-4e27-8908-b71e5a5718ea.jpg`,
  heroEnd: `${UP}/7d793518-115e-4735-a036-a4b8fd7e050c.jpg`,
  ogImage: `${UP}/ce7feb8b-51c7-4738-b8fd-95b0b659a32d.jpg`,
  keyframeNight: `${GEN}/hf_20261208_113959_6cca3862-9ae8-4a64-8228-6628136f2e81.png`,
  keyframeDawn: `${GEN}/hf_20261208_114341_b29c5efd-4348-4a17-8cb3-01506d8ab9ea.png`,
  lantern: `${GEN}/hf_20261208_113958_9d495a38-d61d-4214-8716-788fee7e0264.png`,
  boat: `${GEN}/hf_20261208_113958_122077e4-5883-4daa-bb6d-fa50b5254e6c.png`,
  lighthouse: `${GEN}/hf_20261208_113959_a0f7dd46-3240-443c-aa99-984e8cda5cc7.png`,
} as const;
