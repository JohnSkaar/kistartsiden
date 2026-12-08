import type { MetadataRoute } from "next";

import { listPublished } from "@/lib/queries";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statics = ["", "/prosjekter", "/retningslinjer", "/om", "/vilkar", "/personvern"].map((p) => ({ url: `${site.url}${p}` }));
  try {
    const items = await listPublished({ limit: 1000 });
    return [...statics, ...items.map((p) => ({ url: `${site.url}/prosjekter/${p.slug}`, lastModified: p.publishedAt ?? undefined }))];
  } catch {
    return statics;
  }
}
