import { STATUS_LABELS } from "@/lib/format";

const TONES = {
  ok: "border-aurora/40 bg-aurora/10 text-aurora",
  wait: "border-amber/40 bg-amber/10 text-amber",
  stop: "border-danger/40 bg-danger/10 text-danger",
  muted: "border-white/15 bg-white/5 text-mist",
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_LABELS[status] ?? { label: status, tone: "muted" as const };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${TONES[s.tone]}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${s.tone === "wait" ? "animate-pulse-soft" : ""}`} />
      {s.label}
    </span>
  );
}
