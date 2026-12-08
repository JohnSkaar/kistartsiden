// Kjører databasemigreringer. Brukes av `npm run vercel-build` før bygget,
// og lokalt med `npm run db:migrate`.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

import { databaseEnvNames, resolveDatabaseUrl } from "../src/lib/db/url.mjs";

const found = resolveDatabaseUrl({ preferUnpooled: true });
if (!found) {
  console.error("✖ Fant ingen databaseadresse (DATABASE_URL / POSTGRES_URL).");
  const names = databaseEnvNames();
  console.error(
    names.length
      ? `  Databaserelaterte variabler som finnes: ${names.join(", ")}`
      : "  Ingen databaserelaterte miljøvariabler finnes i dette miljøet. Er databasen koblet til akkurat dette prosjektet og miljøet (Production)?",
  );
  process.exit(process.env.VERCEL ? 1 : 0);
}

console.log(`Migrerer databasen via ${found.name} …`);
const pool = new pg.Pool({ connectionString: found.url, max: 1, connectionTimeoutMillis: 15_000 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("Databasen er oppdatert.");
} catch (err) {
  const cause = err instanceof Error && err.cause instanceof Error ? err.cause.message : "";
  console.error(`✖ Migreringen feilet: ${cause || (err instanceof Error ? err.message : err)}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
