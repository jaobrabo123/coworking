import { Duration } from "@nestjs/authentication";
import { registerAs } from "@nestjs/config";

export default registerAs("app", () => ({
    nodeEnv: process.env.NODE_ENV?.toLowerCase() || "development",
    appUrl: process.env.APP_URL!,
    frontendUrl: process.env.FRONTEND_URL!,
    webOrigins: process.env.WEB_ORIGINS?.split(",") || [],
    smtpUrl: process.env.SMTP_URL,
    appEmail: process.env.APP_EMAIL!,
    appDomain: process.env.APP_DOMAIN!,
    authentication: {
        jwtSecret: process.env.JWT_SECRET!,
        session: {
            absoluteTtl: (process.env.SESSION_ABSOLUTE_TTL as Duration | undefined) || "30d",
            idleTtl: (process.env.SESSION_IDLE_TTL as Duration | undefined) || "7d",
        },
        accessToken: { ttl: (process.env.ACCESS_TOKEN_TTL as Duration | undefined) || "15m" },
        refreshToken: {
            absoluteTtl: (process.env.REFRESH_TOKEN_ABSOLUTE_TTL as Duration | undefined) || "30d",
            ttl: (process.env.REFRESH_TOKEN_TTL as Duration | undefined) || "7d",
        },
        oidc: { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } },
        mfa: { encryptionKeys: [process.env.TOTP_ENCRYPTION_KEY!] },
    },
}));
