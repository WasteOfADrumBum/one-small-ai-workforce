import { z } from "zod";

// Local-development defaults. They are public in this repository, so a Vercel
// production deployment must never run with them (docs/SECURITY.md).
export const DEV_DEFAULTS = {
  NEXTAUTH_SECRET: "change-me-in-production",
  DEMO_AUTH_USERNAME: "demo",
  DEMO_AUTH_PASSWORD: "demo-password",
} as const;

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgresql://localhost:5432/onesmall"),
  NEXTAUTH_URL: z.string().url().optional(),
  NEXTAUTH_SECRET: z.string().min(16).default(DEV_DEFAULTS.NEXTAUTH_SECRET),
  DEMO_AUTH_USERNAME: z.string().default(DEV_DEFAULTS.DEMO_AUTH_USERNAME),
  DEMO_AUTH_PASSWORD: z.string().default(DEV_DEFAULTS.DEMO_AUTH_PASSWORD),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const parsed = envSchema.parse({
    DATABASE_URL: source.DATABASE_URL,
    NEXTAUTH_URL: source.NEXTAUTH_URL,
    NEXTAUTH_SECRET: source.NEXTAUTH_SECRET,
    DEMO_AUTH_USERNAME: source.DEMO_AUTH_USERNAME,
    DEMO_AUTH_PASSWORD: source.DEMO_AUTH_PASSWORD,
  });
  if (source.VERCEL_ENV === "production") {
    const unsafe = (
      Object.keys(DEV_DEFAULTS) as (keyof typeof DEV_DEFAULTS)[]
    ).filter((key) => parsed[key] === DEV_DEFAULTS[key]);
    if (unsafe.length > 0) {
      // Names only, never values.
      throw new Error(
        `Refusing to start in production with development defaults for: ${unsafe.join(", ")}`,
      );
    }
  }
  return parsed;
}

export const env = parseEnv(process.env);
