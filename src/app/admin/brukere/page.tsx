import { desc, eq, sql } from "drizzle-orm";
import type { Metadata } from "next";

import { setUserStatusAction } from "@/app/actions/admin";
import { db } from "@/lib/db";
import { projects, users } from "@/lib/db/schema";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Brukere", robots: { index: false } };

export default async function AdminUsersPage() {
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      email: users.email,
      role: users.role,
      status: users.status,
      verified: users.emailVerifiedAt,
      createdAt: users.createdAt,
      projects: sql<number>`count(${projects.id})::int`,
    })
    .from(users)
    .leftJoin(projects, eq(projects.ownerId, users.id))
    .groupBy(users.id)
    .orderBy(desc(users.createdAt))
    .limit(300);
  return (
    <div>
      <h1 className="display text-5xl text-paper">Brukere</h1>
      <p className="mt-3 text-sm text-mist">Administratorer settes med miljøvariabelen ADMIN_EMAILS.</p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-night/80 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mist">
            <tr>
              <th className="p-4">Brukernavn</th>
              <th className="p-4">Navn</th>
              <th className="p-4">E-post</th>
              <th className="p-4">Prosjekter</th>
              <th className="p-4">Registrert</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="p-4 font-mono text-paper">{u.username}</td>
                <td className="p-4 text-paper">
                  {u.name} {u.role === "admin" && <span className="ml-1 text-xs text-aurora">admin</span>}
                </td>
                <td className="p-4 text-paper/75">
                  {u.email} {u.verified ? <span className="text-xs text-aurora">✓</span> : null}
                </td>
                <td className="p-4 text-paper/75">{u.projects}</td>
                <td className="p-4 text-mist">{formatDate(u.createdAt)}</td>
                <td className="p-4">
                  {u.role === "admin" ? (
                    <span className="text-xs text-mist">–</span>
                  ) : (
                    <form action={setUserStatusAction} className="flex items-center gap-2">
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="status" value={u.status === "active" ? "suspended" : "active"} />
                      <span className={u.status === "active" ? "text-aurora" : "text-danger"}>{u.status === "active" ? "Aktiv" : "Sperret"}</span>
                      <button className={u.status === "active" ? "btn-danger !px-3 !py-1 text-xs" : "btn-ghost !px-3 !py-1 text-xs"}>
                        {u.status === "active" ? "Sperr" : "Gjenåpne"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
