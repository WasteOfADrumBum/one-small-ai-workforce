import { defineConfig } from "@prisma/config";

// Prisma 7 no longer reads .env by itself. Load it with Node's built-in
// loader (no dotenv dependency) when the file exists; CI and hosted
// environments set DATABASE_URL directly.
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Not every command needs a database (prisma generate runs in CI without
    // one), so fall back to an empty string instead of throwing.
    url: process.env.DATABASE_URL ?? "",
  },
});
