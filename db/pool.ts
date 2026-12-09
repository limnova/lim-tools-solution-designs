import "server-only";
import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 10_000,
  });

// Reuse the pool across Next.js hot reloads in development.
if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}
