import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Chromium for skjermbilder av prosjektsidene må ikke pakkes av bundleren.
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  // Chromium-binæren leses fra disk ved kjøring; ta den med bare i rutene som tar skjermbilder.
  outputFileTracingIncludes: {
    "/": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/prosjekter": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/send-inn": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/mine-prosjekter": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/mine-prosjekter/**": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/admin/**": ["./node_modules/@sparticuz/chromium/bin/**"],
    "/api/cron/overvak": ["./node_modules/@sparticuz/chromium/bin/**"],
  },
  images: {
    // Designbildene og hero-filmen er laget med Higgsfield og ligger på deres CDN.
    // Vercel optimaliserer og mellomlagrer bildene, så de serveres fra vårt eget domene.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "d8j0ntlcm91z4.cloudfront.net",
        pathname: "/user_3Ipc1bcrZt27tWpXOoyuXF8Mztc/**",
      },
      {
        protocol: "https",
        hostname: "d2ol7oe51mr4n9.cloudfront.net",
        pathname: "/user_3Ipc1bcrZt27tWpXOoyuXF8Mztc/**",
      },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
