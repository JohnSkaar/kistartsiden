import { and, desc, eq, isNull, or, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { messages, users } from "@/lib/db/schema";

export async function findMemberByUsername(username: string) {
  const u = username.toUpperCase();
  if (!/^[A-Z]{2}-\d{3,}$/.test(u)) return null;
  return db.query.users.findFirst({
    where: and(eq(users.username, u), eq(users.status, "active")),
    columns: { id: true, username: true, createdAt: true },
  });
}

export async function unreadCount(userId: string) {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(messages)
    .where(and(eq(messages.recipientId, userId), isNull(messages.readAt)));
  return row?.n ?? 0;
}

/** Én rad per samtalepartner, med siste melding og antall uleste. */
export async function listConversations(userId: string) {
  const rows = await db.execute<{
    other_id: string;
    username: string;
    last_body: string;
    last_at: Date;
    last_from_me: boolean;
    unread: number;
  }>(sql`
    with m as (
      select *, case when sender_id = ${userId} then recipient_id else sender_id end as other_id
      from messages where sender_id = ${userId} or recipient_id = ${userId}
    ), last as (
      select distinct on (other_id) other_id, body as last_body, created_at as last_at, sender_id = ${userId} as last_from_me
      from m order by other_id, created_at desc
    )
    select last.*, u.username,
      (select count(*)::int from m where m.other_id = last.other_id and m.recipient_id = ${userId} and m.read_at is null) as unread
    from last join users u on u.id = last.other_id
    order by last.last_at desc
    limit 200
  `);
  return rows.rows;
}

export async function getThread(userId: string, otherId: string) {
  return db
    .select()
    .from(messages)
    .where(
      or(
        and(eq(messages.senderId, userId), eq(messages.recipientId, otherId)),
        and(eq(messages.senderId, otherId), eq(messages.recipientId, userId)),
      ),
    )
    .orderBy(desc(messages.createdAt))
    .limit(200);
}

export async function markThreadRead(userId: string, otherId: string) {
  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(and(eq(messages.recipientId, userId), eq(messages.senderId, otherId), isNull(messages.readAt)));
}
