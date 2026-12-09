const dateFmt = new Intl.DateTimeFormat("nb-NO", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" });
const dateTimeFmt = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Oslo",
});

export const formatDate = (d: Date | string | null | undefined) => (d ? dateFmt.format(new Date(d)) : "–");
export const formatDateTime = (d: Date | string | null | undefined) => (d ? dateTimeFmt.format(new Date(d)) : "–");

export function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .replace(/æ/g, "ae")
      .replace(/ø/g, "o")
      .replace(/å/g, "a")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "prosjekt"
  );
}

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export const STATUS_LABELS: Record<string, { label: string; tone: "ok" | "wait" | "stop" | "muted" }> = {
  scanning: { label: "Under automatisk kontroll", tone: "wait" },
  pending_review: { label: "Venter på manuell vurdering", tone: "wait" },
  published: { label: "Publisert", tone: "ok" },
  rejected: { label: "Avvist", tone: "stop" },
  unpublished: { label: "Skjult", tone: "muted" },
};

/** Adressen til skjermbildet av prosjektets side, eller null hvis det ikke finnes ennå. */
export function screenshotSrc(p: { id: string; screenshotAt: Date | string | null }) {
  return p.screenshotAt ? `/api/skjermbilde/${p.id}?v=${new Date(p.screenshotAt).getTime()}` : null;
}
