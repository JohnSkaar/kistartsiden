import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { reportMessageAction } from "@/app/actions/messages";
import { MessageForm } from "@/components/forms/MessageForm";
import { requireUser } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/format";
import { findMemberByUsername, getThread, markThreadRead } from "@/lib/messages";

export const metadata: Metadata = { title: "Samtale", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ brukernavn: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { brukernavn } = await params;
  const sp = await searchParams;
  const me = await requireUser(`/meldinger/${brukernavn}`);
  const other = await findMemberByUsername(brukernavn);
  if (!other?.username) notFound();
  if (other.id === me.id) notFound();

  const thread = (await getThread(me.id, other.id)).reverse();
  await markThreadRead(me.id, other.id);

  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <Link href="/meldinger" className="text-sm text-mist hover:text-aurora">← Alle meldinger</Link>
      <h1 className="display mt-6 text-[clamp(2.4rem,5vw,4rem)] text-paper">
        Samtale med{" "}
        <Link href={`/medlem/${other.username}`} className="font-mono text-aurora">
          {other.username}
        </Link>
      </h1>
      {sp.sendt && <p role="status" className="mt-6 rounded-xl border border-aurora/40 bg-aurora/10 p-3 text-sm text-aurora">Meldingen er sendt.</p>}
      {sp.rapportert && <p role="status" className="mt-6 rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm text-amber">Takk. Meldingen er sendt til moderator.</p>}

      <ol className="mt-10 grid gap-3" aria-label="Meldingslogg">
        {thread.length === 0 && <li className="text-paper/70">Ingen meldinger ennå. Skriv den første under.</li>}
        {thread.map((m) => {
          const mine = m.senderId === me.id;
          return (
            <li key={m.id} className={`max-w-[85%] rounded-2xl border p-4 ${mine ? "ml-auto border-aurora/30 bg-aurora/[0.07]" : "border-white/10 bg-night/70"}`}>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mist">
                {mine ? "Du" : other.username} · {formatDateTime(m.createdAt)}
                {mine && m.readAt ? " · lest" : ""}
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-paper/90">{m.body}</p>
              {!mine && (
                <form action={reportMessageAction} className="mt-2">
                  <input type="hidden" name="messageId" value={m.id} />
                  <button className="text-xs text-mist underline hover:text-danger" disabled={Boolean(m.reportedAt)}>
                    {m.reportedAt ? "Rapportert" : "Rapporter"}
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ol>

      <div className="card mt-10 p-6">
        <MessageForm to={other.username} />
      </div>
    </div>
  );
}
