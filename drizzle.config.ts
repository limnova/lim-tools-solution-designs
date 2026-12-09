import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Load .env.local / .env the same way Next.js does.
loadEnvConfig(process.cwd());

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!url) {
  console.warn(
    "DATABASE_URL/DIRECT_URL is not set. `db:generate` still works, but `db:migrate`/`db:studio` will fail.",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // Prefer the direct (unpooled) connection for migrations.
    url: url ?? "",
  },
  strict: true,
  verbose: true,
});
