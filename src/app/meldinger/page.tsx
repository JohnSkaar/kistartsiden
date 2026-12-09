import type { Metadata } from "next";
import Link from "next/link";

import { requireUser } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/format";
import { listConversations } from "@/lib/messages";

export const metadata: Metadata = { title: "Meldinger", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const me = await requireUser("/meldinger");
  const conversations = await listConversations(me.id);
  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">Du er {me.username}</p>
      <h1 className="display text-[clamp(2.8rem,6vw,5rem)] text-paper">Meldinger</h1>
      <p className="mt-4 text-paper/70">
        Samtalene dine med andre medlemmer. Begge parter ser bare brukernavn. Start en ny samtale ved å trykke på et brukernavn
        på en prosjektside.
      </p>
      <ul className="mt-10 grid gap-3">
        {conversations.length === 0 && <li className="card p-8 text-paper/70">Ingen meldinger ennå.</li>}
        {conversations.map((c) => (
          <li key={c.other_id}>
            <Link href={`/meldinger/${c.username}`} className="card flex items-start justify-between gap-4 p-5 transition-colors hover:border-aurora/40">
              <div className="min-w-0">
                <p className="font-mono text-paper">
                  {c.username}
                  {c.unread > 0 && <span className="ml-2 rounded-full bg-aurora px-2 py-0.5 font-sans text-xs font-semibold text-ink">{c.unread} ny</span>}
                </p>
                <p className="mt-1 truncate text-sm text-paper/70">
                  {c.last_from_me ? "Du: " : ""}
                  {c.last_body}
                </p>
              </div>
              <span className="shrink-0 text-xs text-mist">{formatDateTime(c.last_at)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
