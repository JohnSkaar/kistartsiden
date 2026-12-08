import type { Metadata } from "next";

import { DeleteAccountForm, NameForm, PasswordForm } from "@/components/forms/AccountForms";
import { requireUser } from "@/lib/auth/guards";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Konto" };

export default async function AccountPage() {
  const user = await requireUser("/konto");
  return (
    <div className="container-x max-w-3xl pb-28 pt-32 sm:pt-40">
      <p className="eyebrow mb-4">Konto</p>
      <h1 className="display text-[clamp(2.8rem,6vw,5rem)] text-paper">Dine opplysninger</h1>
      <p className="mt-4 text-paper/70">
        {user.email} · bruker siden {formatDate(user.createdAt)}
      </p>
      <div className="mt-12 grid gap-8">
        <section className="card p-6 sm:p-8">
          <h2 className="display mb-5 text-2xl text-paper">Navn</h2>
          <NameForm name={user.name} />
        </section>
        <section className="card p-6 sm:p-8">
          <h2 className="display mb-5 text-2xl text-paper">Passord</h2>
          <PasswordForm />
        </section>
        <section className="card p-6 sm:p-8">
          <h2 className="display mb-3 text-2xl text-paper">Innsyn og dataportabilitet</h2>
          <p className="mb-5 text-sm text-paper/75">Last ned alt vi har lagret om deg og prosjektene dine som en JSON-fil (GDPR art. 15 og 20).</p>
          <a href="/api/konto/eksport" className="btn-ghost">Last ned mine data</a>
        </section>
        <section className="card border-danger/30 p-6 sm:p-8">
          <h2 className="display mb-5 text-2xl text-danger">Slett bruker</h2>
          <DeleteAccountForm />
        </section>
      </div>
    </div>
  );
}
