import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/forms/AuthForms";
import { AuthShell } from "@/components/ui/AuthShell";

export const metadata: Metadata = { title: "Nytt passord", robots: { index: false } };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AuthShell eyebrow="Nytt passord" title="Velg et nytt passord">
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
