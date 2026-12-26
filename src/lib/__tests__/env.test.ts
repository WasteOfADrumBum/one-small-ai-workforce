import { describe, expect, it } from "vitest";
import { DEV_DEFAULTS, parseEnv } from "../env";

const strong = {
  NEXTAUTH_SECRET: "a-long-random-production-secret-value",
  DEMO_AUTH_USERNAME: "owner",
  DEMO_AUTH_PASSWORD: "a-long-random-password",
};

describe("parseEnv", () => {
  it("uses development defaults outside Vercel production", () => {
    const env = parseEnv({});
    expect(env.NEXTAUTH_SECRET).toBe(DEV_DEFAULTS.NEXTAUTH_SECRET);
    expect(parseEnv({ VERCEL_ENV: "preview" }).DEMO_AUTH_USERNAME).toBe("demo");
  });

  it("refuses Vercel production with any development default, naming only the variables", () => {
    expect(() => parseEnv({ VERCEL_ENV: "production" })).toThrow(
      /NEXTAUTH_SECRET, DEMO_AUTH_USERNAME, DEMO_AUTH_PASSWORD/,
    );
    expect(() =>
      parseEnv({
        VERCEL_ENV: "production",
        ...strong,
        DEMO_AUTH_PASSWORD: "demo-password",
      }),
    ).toThrow(
      /^Refusing to start in production with development defaults for: DEMO_AUTH_PASSWORD$/,
    );
  });

  it("accepts Vercel production when every value is set", () => {
    expect(
      parseEnv({ VERCEL_ENV: "production", ...strong }).NEXTAUTH_SECRET,
    ).toBe(strong.NEXTAUTH_SECRET);
  });
});
