import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";
import { resolveDatabaseUrl } from "./url.mjs";

const globalForDb = globalThis as unknown as { __ksPool?: Pool };

function createPool() {
  const connectionString = resolveDatabaseUrl()?.url;
  if (!connectionString) {
    throw new Error("DATABASE_URL mangler. Se README for oppsett av databasen.");
  }
  return new Pool({
    connectionString,
    // Serverless-funksjoner skal holde få tilkoblinger hver; bruk gjerne Neons «pooled» URL.
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idleTimeoutMillis: 10_000,
  });
}

function getPool() {
  if (!globalForDb.__ksPool) globalForDb.__ksPool = createPool();
  return globalForDb.__ksPool;
}

type DB = ReturnType<typeof drizzle<typeof schema>>;
let _db: DB | undefined;

/** Lat initialisering, slik at `next build` ikke krever en database. */
export const db = new Proxy({} as DB, {
  get(_target, prop, receiver) {
    if (!_db) _db = drizzle(getPool(), { schema });
    return Reflect.get(_db, prop, receiver);
  },
});

export { schema };
