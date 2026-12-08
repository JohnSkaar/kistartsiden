import type { Metadata } from "next";

import { ResetRequestForm } from "@/components/forms/AuthForms";
import { AuthShell } from "@/components/ui/AuthShell";
import { mailEnabled } from "@/lib/mail";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Glemt passord" };

export default function ForgotPage() {
  return (
    <AuthShell eyebrow="Glemt passord" title="Lag nytt passord">
      {mailEnabled() ? (
        <ResetRequestForm />
      ) : (
        <p className="text-paper/80">
          Tilbakestilling på e-post er ikke slått på ennå. Skriv til <a className="text-aurora underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>, så hjelper vi deg.
        </p>
      )}
    </AuthShell>
  );
}
