import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function clientInfo() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "ukjent").trim();
  const userAgent = (h.get("user-agent") ?? "").slice(0, 300);
  return { ip, ipHash: hashIp(ip), userAgent };
}

/** IP-adresser lagres aldri i klartekst, bare som saltet hash for misbruksvern. */
export function hashIp(ip: string) {
  const salt = process.env.AUTH_SECRET ?? "kistartsiden-dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
