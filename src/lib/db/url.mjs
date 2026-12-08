// Finner databaseadressen uansett hvordan Vercel-integrasjonen har navngitt variabelen
// (DATABASE_URL, POSTGRES_URL, eller med prefiks som STORAGE_DATABASE_URL).

const POOLED = ["DATABASE_URL", "POSTGRES_URL", "POSTGRES_PRISMA_URL"];
const UNPOOLED = ["DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "POSTGRES_URL_NO_SSL"];

/**
 * @param {{ preferUnpooled?: boolean }} [opts]
 * @returns {{ name: string, url: string } | null}
 */
export function resolveDatabaseUrl(opts = {}) {
  const env = process.env;
  const order = opts.preferUnpooled ? [...UNPOOLED, ...POOLED] : [...POOLED, ...UNPOOLED];
  for (const name of order) if (env[name]) return { name, url: env[name] };
  // Variabler med prefiks, f.eks. STORAGE_DATABASE_URL eller NEON_POSTGRES_URL.
  const suffixes = opts.preferUnpooled ? [...UNPOOLED, ...POOLED] : [...POOLED, ...UNPOOLED];
  for (const suffix of suffixes) {
    const name = Object.keys(env).find((k) => k.endsWith(`_${suffix}`) && env[k]);
    if (name) return { name, url: env[name] };
  }
  return null;
}

/** Navn (aldri verdier) på miljøvariabler som ser databaserelaterte ut – til feilsøking. */
export function databaseEnvNames() {
  return Object.keys(process.env)
    .filter((k) => /DATABASE|POSTGRES|^PG|NEON/i.test(k))
    .sort();
}
