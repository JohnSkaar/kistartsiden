import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/forms/AuthForms";
import { AuthShell } from "@/components/ui/AuthShell";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Opprett bruker" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ neste?: string }> }) {
  if (await getCurrentUser()) redirect("/mine-prosjekter");
  const { neste } = await searchParams;
  return (
    <AuthShell eyebrow="Ny bruker" title={<>Tenn ditt <em className="text-amber">første lys</em></>}>
      <RegisterForm next={neste} />
    </AuthShell>
  );
}
