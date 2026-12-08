import type { ReactNode } from "react";

export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h1 className="display text-[clamp(2.8rem,6vw,5rem)] text-paper">{title}</h1>
      {updated && <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-mist">Sist oppdatert {updated}</p>}
      <div className="prose-ks mt-10">{children}</div>
    </div>
  );
}
