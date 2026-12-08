import type { Metadata } from "next";
import Link from "next/link";

import { resendVerificationAction } from "@/app/actions/auth";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { requireUser } from "@/lib/auth/guards";
import { mailEnabled } from "@/lib/mail";

export const metadata: Metadata = { title: "Send inn prosjekt" };
export const maxDuration = 60;

export default async function SubmitPage() {
  const user = await requireUser("/send-inn");
  const needsVerification = mailEnabled() && !user.emailVerifiedAt;
  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">Send inn</p>
      <h1 className="display text-[clamp(2.8rem,6vw,5rem)] text-paper">Del prosjektet ditt</h1>
      <p className="mt-5 max-w-2xl text-paper/75">
        Fyll ut skjemaet og avgi erklæringen. Prosjektet kontrolleres automatisk før det publiseres. Les{" "}
        <Link href="/retningslinjer" className="text-aurora underline">retningslinjene</Link> først hvis du er usikker.
      </p>
      {needsVerification ? (
        <div className="card mt-10 grid gap-4 p-6">
          <p className="text-paper">Bekreft e-postadressen din før du sender inn. Vi har sendt en lenke til {user.email}.</p>
          <form action={resendVerificationAction}>
            <button className="btn-ghost">Send ny bekreftelseslenke</button>
          </form>
        </div>
      ) : (
        <div className="mt-12">
          <ProjectForm />
        </div>
      )}
    </div>
  );
}
