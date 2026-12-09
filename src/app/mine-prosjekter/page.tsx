import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { deleteProjectAction, hideProjectAction, republishProjectAction } from "@/app/actions/projects";
import { resendVerificationAction } from "@/app/actions/auth";
import { FlagList } from "@/components/ui/FlagList";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/format";
import { mailEnabled } from "@/lib/mail";

export const metadata: Metadata = { title: "Mine prosjekter" };
export const dynamic = "force-dynamic";

const NOTICES: Record<string, string> = {
  velkommen: "Velkommen! Brukeren er opprettet. Andre ser deg bare som brukernavnet ditt.",
  sendt: "Takk! Prosjektet kontrolleres nå automatisk. Oppdater siden om litt for å se status.",
  endret: "Endringene er lagret og kontrolleres på nytt.",
  slettet: "Prosjektet er slettet.",
  bekreftet: "E-postadressen er bekreftet.",
  passord: "Passordet er oppdatert.",
  bekreftelse: "Vi har sendt en ny bekreftelseslenke.",
};

export default async function MyProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser("/mine-prosjekter");
  const sp = await searchParams;
  const notice = Object.keys(NOTICES).find((k) => sp[k] !== undefined);
  const list = await db.query.projects.findMany({ where: eq(projects.ownerId, user.id), orderBy: desc(projects.updatedAt) });

  return (
    <div className="container-x pb-28 pt-32 sm:pt-40">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-4">
            Hei, {user.name} · offentlig brukernavn <span className="text-paper">{user.username}</span>
          </p>
          <h1 className="display text-[clamp(2.8rem,6vw,5rem)] text-paper">Mine prosjekter</h1>
        </div>
        <div className="flex flex-wrap gap-2 [&>a]:whitespace-nowrap">
          <Link href="/send-inn" className="btn-primary">Del ny idé</Link>
          <Link href="/meldinger" className="btn-ghost">Meldinger</Link>
          <Link href="/konto" className="btn-ghost">Konto</Link>
        </div>
      </div>

      {notice && (
        <div role="status" className="mt-8 rounded-xl border border-aurora/40 bg-aurora/10 p-4 text-sm text-aurora">
          {NOTICES[notice]}
        </div>
      )}
      {mailEnabled() && !user.emailVerifiedAt && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-amber/40 bg-amber/10 p-4 text-sm text-amber sm:flex-row sm:items-center sm:justify-between">
          <span>Bekreft e-postadressen din ({user.email}) for å kunne sende inn prosjekter.</span>
          <form action={resendVerificationAction}>
            <button className="underline">Send lenken på nytt</button>
          </form>
        </div>
      )}

      <div className="mt-12 grid gap-6">
        {list.length === 0 && (
          <div className="card p-10 text-paper/75">
            Du har ikke delt noe ennå. <Link href="/send-inn" className="text-aurora underline">Del din første idé</Link>.
          </div>
        )}
        {list.map((p) => (
          <article key={p.id} className="card p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <StatusBadge status={p.status} />
                <h2 className="display mt-3 text-3xl text-paper">{p.title}</h2>
                <p className="mt-1 text-sm text-paper/70">{p.tagline}</p>
                <p className="mt-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mist">
                  Sist kontrollert {formatDateTime(p.lastScanAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === "published" && (
                  <Link href={`/prosjekter/${p.slug}`} className="btn-ghost !py-2">Vis</Link>
                )}
                <Link href={`/mine-prosjekter/${p.id}/rediger`} className="btn-ghost !py-2">Rediger</Link>
                {(p.status === "published" || p.status === "pending_review" || p.status === "scanning") && (
                  <form action={hideProjectAction}>
                    <input type="hidden" name="projectId" value={p.id} />
                    <button className="btn-ghost !py-2">Skjul</button>
                  </form>
                )}
                {p.status === "unpublished" && (
                  <form action={republishProjectAction}>
                    <input type="hidden" name="projectId" value={p.id} />
                    <button className="btn-ghost !py-2">Publiser igjen</button>
                  </form>
                )}
              </div>
            </div>

            {p.status === "scanning" && (
              <p className="mt-5 text-sm text-amber">Den automatiske kontrollen pågår. Det tar vanligvis under et minutt.</p>
            )}
            {p.status === "pending_review" && (
              <p className="mt-5 text-sm text-paper/80">
                En moderator ser på prosjektet før det publiseres. Du får e-post når det er vurdert. Funnene under er bare
                mistanker, ikke en avgjørelse.
              </p>
            )}
            {p.reviewNote && (p.status === "rejected" || p.status === "unpublished" || p.status === "published") && (
              <div className="mt-5 rounded-xl border border-white/10 bg-ink/40 p-4 text-sm">
                <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mist">Kommentar fra moderator</p>
                <p className="mt-1 text-paper/85">{p.reviewNote}</p>
              </div>
            )}
            {p.flags.length > 0 && p.status !== "published" && (
              <details className="mt-5">
                <summary className="cursor-pointer text-sm text-mist hover:text-paper">Se funn fra siste kontroll ({p.flags.length})</summary>
                <div className="mt-3">
                  <FlagList flags={p.flags} />
                </div>
              </details>
            )}
            <details className="mt-4">
              <summary className="cursor-pointer text-xs text-mist hover:text-danger">Slett prosjektet</summary>
              <form action={deleteProjectAction} className="mt-3 flex flex-wrap items-center gap-3">
                <input type="hidden" name="projectId" value={p.id} />
                <label className="flex items-center gap-2 text-sm text-paper/80">
                  <input type="checkbox" name="bekreft" value="ja" required className="accent-[#FF7A6E]" /> Ja, slett permanent
                </label>
                <button className="btn-danger !py-1.5">Slett</button>
              </form>
            </details>
          </article>
        ))}
      </div>
    </div>
  );
}
