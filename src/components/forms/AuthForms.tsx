"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, registerAction, requestPasswordResetAction, resetPasswordAction } from "@/app/actions/auth";
import { ACCOUNT_TERMS } from "@/lib/guidelines";
import type { FormState } from "@/lib/validation";

import { Declarations, FormMessage, Honeypot, SubmitButton, TextField } from "./Fields";

const initial: FormState = {};

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(registerAction, initial);
  const items = ACCOUNT_TERMS.map((t) =>
    t.key === "vilkar"
      ? { ...t, text: "Jeg har lest og godtar vilkårene for bruk og retningslinjene for innhold (se lenker under)." }
      : t,
  );
  return (
    <form action={action} className="relative grid gap-5" noValidate>
      <Honeypot />
      {next && <input type="hidden" name="neste" value={next} />}
      <FormMessage state={state} />
      <TextField name="name" label="Navn" state={state} required autoComplete="name" hint="Vises aldri offentlig. Du får et anonymt brukernavn av initialene dine og et løpenummer, f.eks. KN-001." maxLength={80} />
      <TextField name="email" type="email" label="E-post" state={state} required autoComplete="email" />
      <TextField name="password" type="password" label="Passord" state={state} required autoComplete="new-password" hint="Minst 10 tegn. En setning du husker, fungerer fint." />
      <Declarations
        name="terms"
        legend="Bekreftelser"
        items={items}
        state={state}
        intro={
          <>
            Les <Link href="/vilkar" target="_blank" className="text-aurora underline">vilkårene</Link>,{" "}
            <Link href="/retningslinjer" target="_blank" className="text-aurora underline">retningslinjene</Link> og{" "}
            <Link href="/personvern" target="_blank" className="text-aurora underline">personvernerklæringen</Link>.
          </>
        }
      />
      <SubmitButton pendingText="Oppretter …">Opprett bruker</SubmitButton>
      <p className="text-sm text-mist">
        Har du bruker? <Link href="/logg-inn" className="text-aurora underline">Logg inn</Link>
      </p>
    </form>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initial);
  return (
    <form action={action} className="grid gap-5" noValidate>
      {next && <input type="hidden" name="neste" value={next} />}
      <FormMessage state={state} />
      <TextField name="email" type="email" label="E-post" state={state} required autoComplete="email" />
      <TextField name="password" type="password" label="Passord" state={state} required autoComplete="current-password" />
      <SubmitButton pendingText="Logger inn …">Logg inn</SubmitButton>
      <div className="flex flex-wrap justify-between gap-2 text-sm text-mist">
        <Link href="/glemt-passord" className="underline hover:text-aurora">Glemt passordet?</Link>
        <span>
          Ny her? <Link href="/registrer" className="text-aurora underline">Opprett bruker</Link>
        </span>
      </div>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action] = useActionState(requestPasswordResetAction, initial);
  return (
    <form action={action} className="grid gap-5" noValidate>
      <FormMessage state={state} />
      <TextField name="email" type="email" label="E-post" state={state} required autoComplete="email" />
      <SubmitButton pendingText="Sender …">Send lenke</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initial);
  return (
    <form action={action} className="grid gap-5" noValidate>
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} />
      <TextField name="password" type="password" label="Nytt passord" state={state} required autoComplete="new-password" hint="Minst 10 tegn." />
      <SubmitButton pendingText="Lagrer …">Lagre nytt passord</SubmitButton>
    </form>
  );
}
