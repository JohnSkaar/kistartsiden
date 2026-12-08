import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/mine-prosjekter", "/konto", "/api", "/tilbakestill-passord", "/bekreft-epost"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
