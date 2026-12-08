"use client";

import { useActionState, useState } from "react";

import { reportProjectAction } from "@/app/actions/projects";
import { REPORT_REASONS } from "@/lib/reports";
import type { FormState } from "@/lib/validation";

import { FormMessage, Honeypot, Select, SubmitButton, TextArea } from "./Fields";

export function ReportForm({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(reportProjectAction, {} as FormState);
  if (state.ok) return <FormMessage state={state} />;
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-mist underline hover:text-danger">
        Rapporter innhold
      </button>
    );
  return (
    <form action={action} className="relative grid gap-4 rounded-2xl border border-white/10 bg-ink/50 p-5">
      <Honeypot />
      <input type="hidden" name="projectId" value={projectId} />
      <p className="text-sm text-paper/80">
        Mener du at prosjektet bryter retningslinjene eller loven? Rapporten går til en moderator. Ved flere rapporter skjules
        prosjektet til det er vurdert.
      </p>
      <FormMessage state={state} />
      <Select name="reason" label="Grunn" required state={state} options={REPORT_REASONS} />
      <TextArea name="message" label="Forklaring (valgfritt)" rows={3} maxLength={2000} state={state} />
      <div className="flex gap-3">
        <SubmitButton className="btn-danger" pendingText="Sender …">
          Send rapport
        </SubmitButton>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
          Avbryt
        </button>
      </div>
    </form>
  );
}
