import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { StatusBadge } from "@/components/ui/StatusBadge";
import { db } from "@/lib/db";
import { projects, reports, users, type ProjectStatus } from "@/lib/db/schema";
import { formatDateTime } from "@/lib/format";
import { aiModerationEnabled } from "@/lib/moderation/ai";
import { mailEnabled } from "@/lib/mail";

export const metadata: Metadata = { title: "Moderering", robots: { index: false } };

const TABS: { key: string; label: string; statuses?: ProjectStatus[]; reported?: boolean }[] = [
  { key: "venter", label: "Venter på vurdering", statuses: ["pending_review"] },
  { key: "kontroll", label: "Under kontroll", statuses: ["scanning"] },
  { key: "rapportert", label: "Rapportert", reported: true },
  { key: "publisert", label: "Publisert", statuses: ["published"] },
  { key: "avvist", label: "Avvist / skjult", statuses: ["rejected", "unpublished"] },
];

export default async function AdminQueue({ searchParams }: { searchParams: Promise<{ vis?: string }> }) {
  const { vis = "venter" } = await searchParams;
  const tab = TABS.find((t) => t.key === vis) ?? TABS[0];

  const counts = await db.select({ status: projects.status, n: sql<number>`count(*)::int` }).from(projects).groupBy(projects.status);
  const countOf = (s: ProjectStatus[]) => counts.filter((c) => s.includes(c.status)).reduce((a, c) => a + c.n, 0);
  const [{ open }] = await db.select({ open: sql<number>`count(distinct ${reports.projectId})::int` }).from(reports).where(eq(reports.status, "open"));

  const openReports = db
    .select({ projectId: reports.projectId, n: sql<number>`count(*)::int`.as("n") })
    .from(reports)
    .where(eq(reports.status, "open"))
    .groupBy(reports.projectId)
    .as("open_reports");

  const base = db
    .select({
      id: projects.id,
      title: projects.title,
      status: projects.status,
      riskScore: projects.riskScore,
      flags: projects.flags,
      updatedAt: projects.updatedAt,
      ownerName: users.name,
      ownerUsername: users.username,
      ownerEmail: users.email,
      reportCount: sql<number>`coalesce(${openReports.n}, 0)::int`,
    })
    .from(projects)
    .innerJoin(users, eq(users.id, projects.ownerId))
    .leftJoin(openReports, eq(openReports.projectId, projects.id));

  const rows = await (tab.reported
    ? base.where(sql`${openReports.n} > 0`).orderBy(desc(openReports.n))
    : base.where(and(inArray(projects.status, tab.statuses!))).orderBy(desc(projects.riskScore), desc(projects.updatedAt))
  ).limit(100);

  return (
    <div>
      <h1 className="display text-5xl text-paper">Modereringskø</h1>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-mist">
        <span>KI-vurdering: {aiModerationEnabled() ? "på" : "av (bare regelkontroll)"}</span>
        <span>·</span>
        <span>E-postvarsler: {mailEnabled() ? "på" : "av"}</span>
        <span>·</span>
        <span>Modus: {process.env.MODERATION_MODE === "strict" ? "alt krever godkjenning" : "auto-publiser når kontrollen er ren"}</span>
      </div>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Køer">
        {TABS.map((t) => {
          const n = t.reported ? open : countOf(t.statuses!);
          return (
            <Link
              key={t.key}
              href={`/admin?vis=${t.key}`}
              className={`rounded-full border px-4 py-2 text-sm ${t.key === tab.key ? "border-aurora text-aurora" : "border-white/15 text-paper/75 hover:border-white/40"}`}
            >
              {t.label} <span className="ml-1 font-mono text-xs opacity-70">{n}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10">
        {rows.length === 0 ? (
          <p className="p-8 text-paper/70">Tomt her. 🌙</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-night/80 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mist">
              <tr>
                <th className="p-4">Prosjekt</th>
                <th className="hidden p-4 md:table-cell">Eier</th>
                <th className="p-4">Funn</th>
                <th className="hidden p-4 sm:table-cell">Oppdatert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((r) => {
                const serious = r.flags.filter((f) => f.severity !== "info");
                return (
                  <tr key={r.id} className="hover:bg-white/[0.03]">
                    <td className="p-4">
                      <Link href={`/admin/prosjekter/${r.id}`} className="font-medium text-paper hover:text-aurora">
                        {r.title}
                      </Link>
                      <div className="mt-1.5">
                        <StatusBadge status={r.status} />
                      </div>
                    </td>
                    <td className="hidden p-4 text-paper/70 md:table-cell">
                      <span className="font-mono">{r.ownerUsername}</span> · {r.ownerName}
                      <br />
                      <span className="text-xs text-mist">{r.ownerEmail}</span>
                    </td>
                    <td className="p-4">
                      <span className={`font-mono text-xs ${serious.some((f) => f.severity === "block") ? "text-danger" : serious.length ? "text-amber" : "text-aurora"}`}>
                        risiko {r.riskScore}
                      </span>
                      <ul className="mt-1 space-y-0.5 text-xs text-paper/70">
                        {serious.slice(0, 3).map((f, i) => (
                          <li key={i}>• {f.label}</li>
                        ))}
                        {r.reportCount > 0 && <li className="text-danger">• {r.reportCount} åpne rapporter</li>}
                      </ul>
                    </td>
                    <td className="hidden p-4 text-xs text-mist sm:table-cell">{formatDateTime(r.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
