import Link from "next/link";
import type { ReactNode } from "react";

import { requireAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="container-x pb-28 pt-28">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <p className="eyebrow">Moderering</p>
        <nav className="flex gap-2 text-sm">
          <Link href="/admin" className="btn-ghost !py-1.5">Kø</Link>
          <Link href="/admin/brukere" className="btn-ghost !py-1.5">Brukere</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
