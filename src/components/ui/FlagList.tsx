import type { ModerationFlag } from "@/lib/db/schema";

const SEVERITY = {
  block: { label: "Alvorlig", cls: "border-danger/40 bg-danger/10 text-danger" },
  review: { label: "Vurder", cls: "border-amber/40 bg-amber/10 text-amber" },
  info: { label: "Info", cls: "border-white/15 bg-white/5 text-mist" },
};

const SOURCE: Record<ModerationFlag["source"], string> = {
  tekst: "Skjema",
  lenke: "Lenke",
  nettside: "Lenket side",
  ki: "KI-vurdering",
  rapport: "Rapport",
  system: "System",
};

export function FlagList({ flags, showEvidence = true }: { flags: ModerationFlag[]; showEvidence?: boolean }) {
  if (!flags.length) return <p className="text-sm text-aurora">Ingen funn i siste kontroll.</p>;
  const sorted = [...flags].sort((a, b) => ["block", "review", "info"].indexOf(a.severity) - ["block", "review", "info"].indexOf(b.severity));
  return (
    <ul className="space-y-2">
      {sorted.map((f, i) => (
        <li key={`${f.code}-${i}`} className="rounded-xl border border-white/10 bg-ink/40 p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-[0.7rem] font-medium ${SEVERITY[f.severity].cls}`}>{SEVERITY[f.severity].label}</span>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mist">{SOURCE[f.source]}</span>
            <span className="text-paper">{f.label}</span>
          </div>
          {showEvidence && f.evidence && <p className="mt-1.5 break-words text-xs text-paper/60">«{f.evidence}»</p>}
        </li>
      ))}
    </ul>
  );
}
