import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis;

function getDb() {
  if (globalForDb.__twelveChairsDb) return globalForDb.__twelveChairsDb;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = globalForDb.__twelveChairsPool ?? new Pool({ connectionString: databaseUrl });
  const database = drizzle(pool);

  globalForDb.__twelveChairsPool = pool;
  globalForDb.__twelveChairsDb = database;

  return database;
}

// Lazy proxy: the real connection is created on first query, not at import
// time. This keeps `next build` working on platforms (e.g. Netlify) where
// DATABASE_URL is not available during the build step.
export const db = new Proxy({}, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
