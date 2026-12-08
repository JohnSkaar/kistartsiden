"use client";

import { useActionState } from "react";

import { changePasswordAction, deleteAccountAction, updateNameAction } from "@/app/actions/account";
import type { FormState } from "@/lib/validation";

import { FieldError, FormMessage, SubmitButton, TextField } from "./Fields";

export function NameForm({ name }: { name: string }) {
  const [state, action] = useActionState(updateNameAction, {} as FormState);
  return (
    <form action={action} className="grid gap-4">
      <FormMessage state={state} />
      <TextField name="name" label="Navn" defaultValue={name} state={state} required maxLength={80} />
      <div>
        <SubmitButton className="btn-ghost" pendingText="Lagrer …">Lagre navn</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, {} as FormState);
  return (
    <form action={action} className="grid gap-4">
      <FormMessage state={state} />
      <TextField name="current" type="password" label="Nåværende passord" state={state} required autoComplete="current-password" />
      <TextField name="password" type="password" label="Nytt passord" state={state} required autoComplete="new-password" hint="Minst 10 tegn." />
      <div>
        <SubmitButton className="btn-ghost" pendingText="Lagrer …">Endre passord</SubmitButton>
      </div>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action] = useActionState(deleteAccountAction, {} as FormState);
  return (
    <form action={action} className="grid gap-4">
      <FormMessage state={state} />
      <p className="text-sm text-paper/75">
        Sletter brukeren, alle prosjektene dine, erklæringene og innloggingene permanent. Dette kan ikke angres.
      </p>
      <TextField name="password" type="password" label="Bekreft med passord" state={state} required autoComplete="current-password" />
      <label className="flex items-center gap-2 text-sm text-paper/85">
        <input type="checkbox" name="bekreft" value="ja" className="accent-[#FF7A6E]" /> Ja, slett brukeren min
      </label>
      <FieldError state={state} name="bekreft" />
      <div>
        <SubmitButton className="btn-danger" pendingText="Sletter …">Slett brukeren</SubmitButton>
      </div>
    </form>
  );
}
