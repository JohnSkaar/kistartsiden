import { redirect } from "next/navigation";

import { getCurrentUser } from "./session";

export async function requireUser(next?: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/logg-inn${next ? `?neste=${encodeURIComponent(next)}` : ""}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/");
  return user;
}
