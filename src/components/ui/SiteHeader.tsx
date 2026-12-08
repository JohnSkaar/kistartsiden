import Link from "next/link";

import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/session";

import { Logo } from "./Logo";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const links = [
    { href: "/prosjekter", label: "Prosjekter" },
    { href: "/retningslinjer", label: "Retningslinjer" },
    { href: "/om", label: "Om" },
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-ink/55 backdrop-blur-xl">
      <a href="#innhold" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-ink">
        Hopp til innhold
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="KI-startsiden, til forsiden">
          <Logo />
        </Link>
        <nav aria-label="Hovedmeny" className="hidden items-center gap-7 text-sm text-paper/80 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-aurora">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              {user.role === "admin" && (
                <Link href="/admin" className="btn-ghost !py-2">
                  Moderering
                </Link>
              )}
              <Link href="/mine-prosjekter" className="btn-ghost !py-2">
                Mine prosjekter
              </Link>
              <form action={logoutAction}>
                <button className="btn !px-3 !py-2 text-paper/70 hover:text-paper">Logg ut</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/logg-inn" className="btn !py-2 text-paper/80 hover:text-paper">
                Logg inn
              </Link>
              <Link href="/send-inn" className="btn-primary !py-2">
                Send inn prosjekt
              </Link>
            </>
          )}
        </div>

        <details className="group relative md:hidden">
          <summary className="btn-ghost list-none !px-4 !py-2 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Meny</span>
            <span className="hidden group-open:inline">Lukk</span>
          </summary>
          <div className="card absolute right-0 top-12 flex w-64 flex-col gap-1 p-3 text-paper">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 hover:bg-white/5">
                {l.label}
              </Link>
            ))}
            <hr className="my-2 border-white/10" />
            {user ? (
              <>
                {user.role === "admin" && (
                  <Link href="/admin" className="rounded-lg px-3 py-2 hover:bg-white/5">
                    Moderering
                  </Link>
                )}
                <Link href="/mine-prosjekter" className="rounded-lg px-3 py-2 hover:bg-white/5">
                  Mine prosjekter
                </Link>
                <Link href="/konto" className="rounded-lg px-3 py-2 hover:bg-white/5">
                  Konto
                </Link>
                <form action={logoutAction}>
                  <button className="w-full rounded-lg px-3 py-2 text-left hover:bg-white/5">Logg ut</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/logg-inn" className="rounded-lg px-3 py-2 hover:bg-white/5">
                  Logg inn
                </Link>
                <Link href="/registrer" className="rounded-lg px-3 py-2 hover:bg-white/5">
                  Opprett bruker
                </Link>
                <Link href="/send-inn" className="btn-primary mt-2">
                  Send inn prosjekt
                </Link>
              </>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
