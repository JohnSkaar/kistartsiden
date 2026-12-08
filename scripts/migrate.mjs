// Kjører databasemigreringer. Brukes av `npm run vercel-build` før bygget,
// og lokalt med `npm run db:migrate`.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.error("DATABASE_URL mangler – hopper over migrering.");
  process.exit(process.env.VERCEL ? 1 : 0);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("Databasen er oppdatert.");
} finally {
  await pool.end();
}
