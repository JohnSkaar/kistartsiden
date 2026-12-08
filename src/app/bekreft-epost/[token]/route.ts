import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { consumeEmailToken } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const userId = await consumeEmailToken(token, "verify");
  if (userId) await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, userId));
  const target = userId ? "/mine-prosjekter?bekreftet=1" : "/logg-inn?lenke=ugyldig";
  return NextResponse.redirect(new URL(target, request.url), 303);
}
