import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/forms/AuthForms";
import { AuthShell } from "@/components/ui/AuthShell";
import { getCurrentUser } from "@/lib/auth/session";
import { assets } from "@/lib/assets";

export const metadata: Metadata = { title: "Logg inn" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ neste?: string }> }) {
  if (await getCurrentUser()) redirect("/mine-prosjekter");
  const { neste } = await searchParams;
  return (
    <AuthShell eyebrow="Logg inn" title={<>Velkommen <em className="text-aurora">tilbake</em></>} image={assets.boat}>
      <LoginForm next={neste} />
    </AuthShell>
  );
}
