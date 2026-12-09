import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "ks_intro_sett";

/**
 * Introen vises første gang. Kommer man tilbake senere, via bokmerke, adressefeltet eller en
 * ekstern lenke, går man rett til prosjektene. Klikk på logoen inne på siden og «/?intro=1»
 * viser alltid introen. Søkemotorer og andre klienter uten Sec-Fetch-hoder påvirkes ikke.
 */
export function proxy(request: NextRequest) {
  if (request.nextUrl.searchParams.has("intro")) return NextResponse.next();

  const seen = request.cookies.get(COOKIE)?.value === "1";
  const isDocument = request.method === "GET" && request.headers.get("sec-fetch-dest") === "document";
  const fromOutside = request.headers.get("sec-fetch-site") !== "same-origin";

  if (seen && isDocument && fromOutside) {
    return NextResponse.redirect(new URL("/prosjekter", request.url), 307);
  }
  const res = NextResponse.next();
  if (!seen && isDocument) {
    res.cookies.set(COOKIE, "1", {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return res;
}

export const config = { matcher: "/" };
