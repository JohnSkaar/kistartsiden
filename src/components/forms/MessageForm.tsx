"use client";

import { useActionState } from "react";

import { sendMessageAction } from "@/app/actions/messages";
import type { FormState } from "@/lib/validation";

import { FormMessage, SubmitButton, TextArea } from "./Fields";

export function MessageForm({ to, projectId }: { to: string; projectId?: string }) {
  const [state, action] = useActionState(sendMessageAction, {} as FormState);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="to" value={to} />
      {projectId && <input type="hidden" name="projectId" value={projectId} />}
      <FormMessage state={state} />
      <TextArea
        name="body"
        label={`Melding til ${to}`}
        rows={4}
        maxLength={2000}
        state={state}
        hint="Mottakeren ser bare brukernavnet ditt, aldri navn eller e-post. Vær saklig. Trakassering fører til sperring."
      />
      <div>
        <SubmitButton pendingText="Sender …">Send melding</SubmitButton>
      </div>
    </form>
  );
}
