import { z } from "zod";

export default z
    .object({
        NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
        PORT: z.coerce.number().default(3000),
        DATABASE_URL: z.string(),
        TEST_DATABASE_URL: z.string().optional(),
        JWT_SECRET: z.string(),
        SESSION_ABSOLUTE_TTL: z.string().default("30d"),
        SESSION_IDLE_TTL: z.string().default("7d"),
        ACCESS_TOKEN_TTL: z.string().default("15m"),
        REFRESH_TOKEN_ABSOLUTE_TTL: z.string().default("30d"),
        REFRESH_TOKEN_TTL: z.string().default("7d"),
        APP_URL: z.url(),
        GOOGLE_CLIENT_ID: z.string(),
        GOOGLE_CLIENT_SECRET: z.string(),
        WEB_ORIGINS: z.preprocess(
            v =>
                typeof v === "string"
                    ? v
                          .split(",")
                          .map(url => url.trim())
                          .filter(Boolean)
                    : v,
            z.array(z.url()).default([]),
        ),
        SMTP_URL: z.string().optional(),
        APP_EMAIL: z.email(),
        FRONTEND_URL: z.url(),
        TOTP_ENCRYPTION_KEY: z.string(),
        APP_DOMAIN: z.string(),
    })
    .refine(env => env.NODE_ENV !== "production" || !!env.SMTP_URL, {
        message: "SMTP_URL should be provided in production",
        path: ["SMTP_URL"],
    });
