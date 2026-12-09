import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  approveProjectAction,
  holdProjectAction,
  rejectProjectAction,
  rescanProjectAction,
  unpublishProjectAction,
} from "@/app/actions/admin";
import { FlagList } from "@/components/ui/FlagList";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { db } from "@/lib/db";
import { declarations, moderationEvents, projects, reports } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/format";
import { PROJECT_DECLARATION } from "@/lib/guidelines";
import { REPORT_REASONS } from "@/lib/reports";
import { categoryLabel, optionLabel, PERSONAL_DATA_OPTIONS, RISK_AREAS } from "@/lib/site";

export const metadata: Metadata = { title: "Vurder prosjekt", robots: { index: false } };

export default async function AdminProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const p = await db.query.projects.findFirst({ where: eq(projects.id, id), with: { owner: true } });
  if (!p) notFound();
  const [decls, events, reps] = await Promise.all([
    db.query.declarations.findMany({ where: eq(declarations.projectId, id), orderBy: desc(declarations.createdAt), limit: 5 }),
    db.query.moderationEvents.findMany({ where: eq(moderationEvents.projectId, id), orderBy: desc(moderationEvents.createdAt), limit: 40 }),
    db.query.reports.findMany({ where: eq(reports.projectId, id), orderBy: desc(reports.createdAt), limit: 40 }),
  ]);

  const fields: [string, string][] = [
    ["Kort beskrivelse", p.tagline],
    ["Kategori", categoryLabel(p.category)],
    ["KI-modeller", p.aiTools],
    ["Datakilder", p.dataSources ?? "–"],
    ["Lisens", p.license],
    ["Personopplysninger", optionLabel(PERSONAL_DATA_OPTIONS, p.personalData)],
    ["Høyrisiko", optionLabel(RISK_AREAS, p.riskArea)],
    ["Stikkord", p.tags.join(", ") || "–"],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0">
        <Link href="/admin" className="text-sm text-mist hover:text-aurora">← Køen</Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <StatusBadge status={p.status} />
          {p.requiresManualReview && <span className="text-xs text-amber">Krever manuell godkjenning ved endringer</span>}
        </div>
        <h1 className="display mt-3 text-5xl text-paper">{p.title}</h1>
        <p className="mt-2 text-sm text-mist">
          {p.owner.username} · {p.owner.name} · {p.owner.email} · bruker {p.owner.status === "active" ? "aktiv" : "sperret"}
        </p>
        {sp.lagret && <p className="mt-4 rounded-xl border border-aurora/40 bg-aurora/10 p-3 text-sm text-aurora">Lagret.</p>}
        {sp.skannet && <p className="mt-4 rounded-xl border border-aurora/40 bg-aurora/10 p-3 text-sm text-aurora">Ny kontroll er kjørt.</p>}
        {sp.feil === "begrunnelse" && <p className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-danger">Skriv en begrunnelse til eieren.</p>}

        <section className="mt-8">
          <h2 className="eyebrow mb-3">Funn i siste kontroll · {formatDateTime(p.lastScanAt)}</h2>
          <FlagList flags={p.flags} />
          {p.aiVerdict && (
            <div className="mt-3 rounded-xl border border-white/10 bg-ink/40 p-3 text-sm">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mist">KI-vurdering ({p.aiVerdict.model}): </span>
              <span className="text-paper">{p.aiVerdict.verdict}</span>
              {p.aiVerdict.reasoning && <p className="mt-1 text-paper/70">{p.aiVerdict.reasoning}</p>}
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="eyebrow mb-3">Innhold</h2>
          <dl className="card divide-y divide-white/10 text-sm">
            {fields.map(([k, v]) => (
              <div key={k} className="grid gap-1 p-3 sm:grid-cols-[180px_1fr]">
                <dt className="text-mist">{k}</dt>
                <dd className="break-words text-paper">{v}</dd>
              </div>
            ))}
            <div className="grid gap-1 p-3 sm:grid-cols-[180px_1fr]">
              <dt className="text-mist">Lenke</dt>
              <dd className="break-all">
                <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" className="text-aurora underline">{p.url}</a>
                {p.pageTitle && <span className="block text-xs text-mist">Sidetittel: {p.pageTitle}</span>}
              </dd>
            </div>
            {p.repoUrl && (
              <div className="grid gap-1 p-3 sm:grid-cols-[180px_1fr]">
                <dt className="text-mist">Kode</dt>
                <dd className="break-all">
                  <a href={p.repoUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-aurora underline">{p.repoUrl}</a>
                </dd>
              </div>
            )}
          </dl>
          <div className="card mt-4 whitespace-pre-line p-4 text-sm leading-relaxed text-paper/85">{p.description}</div>
        </section>

        <section className="mt-10">
          <h2 className="eyebrow mb-3">Rapporter ({reps.length})</h2>
          {reps.length === 0 ? (
            <p className="text-sm text-mist">Ingen rapporter.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {reps.map((r) => (
                <li key={r.id} className="rounded-xl border border-white/10 bg-ink/40 p-3">
                  <span className={r.status === "open" ? "text-danger" : "text-mist"}>{r.status === "open" ? "Åpen" : "Løst"}</span> ·{" "}
                  {optionLabel(REPORT_REASONS, r.reason)} · <span className="text-mist">{formatDateTime(r.createdAt)}</span>
                  {r.message && <p className="mt-1 text-paper/75">{r.message}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-10">
          <h2 className="eyebrow mb-3">Erklæringer</h2>
          <ul className="space-y-2 text-sm">
            {decls.map((d) => (
              <li key={d.id} className="rounded-xl border border-white/10 bg-ink/40 p-3">
                {d.version} · {formatDateTime(d.createdAt)} · {d.items.length}/{PROJECT_DECLARATION.length} punkter
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="eyebrow mb-3">Hendelseslogg</h2>
          <ol className="relative space-y-3 border-l border-white/10 pl-5 text-sm">
            {events.map((e) => (
              <li key={e.id}>
                <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-aurora/70" />
                <span className="font-mono text-xs text-mist">{formatDateTime(e.createdAt)}</span>{" "}
                <span className="text-paper">{e.action}</span>{" "}
                <span className="text-mist">({e.actor}{e.fromStatus ? `: ${e.fromStatus} → ${e.toStatus}` : ""})</span>
                {e.reason && <p className="text-paper/70">{e.reason}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <aside className="grid content-start gap-4 lg:sticky lg:top-24">
        <form action={approveProjectAction} className="card grid gap-3 p-5">
          <input type="hidden" name="projectId" value={p.id} />
          <h2 className="font-semibold text-paper">Godkjenn og publiser</h2>
          <textarea name="note" rows={2} className="input text-sm" placeholder="Valgfri kommentar til eieren" />
          <button className="btn-primary">Godkjenn</button>
        </form>
        <form action={rejectProjectAction} className="card grid gap-3 p-5">
          <input type="hidden" name="projectId" value={p.id} />
          <h2 className="font-semibold text-paper">Avvis</h2>
          <textarea name="note" rows={3} className="input text-sm" placeholder="Begrunnelse som sendes til eieren (påkrevd)" required />
          <button className="btn-danger">Avvis</button>
        </form>
        {p.status === "published" && (
          <form action={unpublishProjectAction} className="card grid gap-3 p-5">
            <input type="hidden" name="projectId" value={p.id} />
            <h2 className="font-semibold text-paper">Skjul publisert prosjekt</h2>
            <textarea name="note" rows={2} className="input text-sm" placeholder="Begrunnelse til eieren (påkrevd)" required />
            <button className="btn-danger">Skjul</button>
          </form>
        )}
        <div className="card grid gap-2 p-5">
          <form action={rescanProjectAction}>
            <input type="hidden" name="projectId" value={p.id} />
            <button className="btn-ghost w-full">Kjør automatisk kontroll på nytt</button>
          </form>
          {p.status !== "pending_review" && (
            <form action={holdProjectAction}>
              <input type="hidden" name="projectId" value={p.id} />
              <button className="btn-ghost w-full">Sett til manuell vurdering</button>
            </form>
          )}
          {p.status === "published" && (
            <Link href={`/prosjekter/${p.slug}`} className="btn-ghost w-full">Vis offentlig side</Link>
          )}
        </div>
      </aside>
    </div>
  );
}
