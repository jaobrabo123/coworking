import "dotenv/config";
import { defineConfig, PostgreSqlDriver } from "@mikro-orm/postgresql";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { Migrator } from "@mikro-orm/migrations";
import { User } from "./modules/user/entities/user.entity.js";
import { AppSession } from "./modules/auth/entities/app-session.entity.js";
import { RefreshToken } from "./modules/auth/tokens/entities/refresh-token.entity.js";
import { UserIdentity } from "./modules/user/entities/user-identity.entity.js";
import { OidcLogin } from "./modules/auth/oidc/entities/oidc-login.entity.js";
import { EmailToken } from "./modules/auth/entities/email-token.entity.js";
import { MfaAuthenticator } from "./modules/auth/mfa/entities/mfa-authenticator.entity.js";
import { MfaRecoveryCode } from "./modules/auth/mfa/entities/mfa-recovery-code.entity.js";
import { MfaFailure } from "./modules/auth/mfa/entities/mfa-failure.entity.js";
import { Passkey } from "./modules/auth/passkey/entities/passkey.entity.js";
import { PasskeyChallenge } from "./modules/auth/passkey/entities/passkey-challenge.entity.js";
import { MagicLink } from "./modules/auth/magic-link/entities/magic-link.entity.js";
import { MagicLinkCode } from "./modules/auth/magic-link/entities/magic-link-code.entity.js";
import { Handoff } from "./modules/auth/magic-link/entities/handoff.entity.js";

// O próprio Vitest já injeta "test" no NODE_ENV, ent não precisa configurar manualmente
const isTestMode = process.env.NODE_ENV?.toLowerCase() === "test";

export default defineConfig({
    // entities: ["./dist/**/*.entity.js"],
    // entitiesTs: ["./src/**/*.entity.ts"],
    entities: [
        User,
        AppSession,
        RefreshToken,
        UserIdentity,
        OidcLogin,
        EmailToken,
        MfaAuthenticator,
        MfaRecoveryCode,
        MfaFailure,
        Passkey,
        PasskeyChallenge,
        MagicLink,
        MagicLinkCode,
        Handoff,
    ],
    driver: PostgreSqlDriver,
    clientUrl: isTestMode ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL,
    metadataProvider: ReflectMetadataProvider,
    extensions: [Migrator],
    migrations: {
        path: "./dist/migrations",
        pathTs: "./src/migrations",
    },
    allowGlobalContext: isTestMode,
    debug: false,
});
