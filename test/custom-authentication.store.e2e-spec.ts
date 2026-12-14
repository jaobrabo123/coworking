import { Test, type TestingModule } from "@nestjs/testing";
import { EntityManager, MikroORM } from "@mikro-orm/postgresql";
import { AuthenticationStorage } from "@nestjs/authentication";
import { authenticationStoreContract, AuthenticationStoreFactory } from "@nestjs/authentication/testing";
import { AppModule } from "../src/app.module.js";
import { CustomAuthenticationStore } from "../src/modules/auth/custom-authentication.store.js";
import { RefreshToken } from "../src/modules/auth/tokens/entities/refresh-token.entity.js";
import { AppSession } from "../src/modules/auth/entities/app-session.entity.js";
import { INestApplication } from "@nestjs/common";
import { App } from "supertest/types.js";
import { UserIdentity } from "../src/modules/user/entities/user-identity.entity.js";
import { User } from "../src/modules/user/entities/user.entity.js";
import { OidcLogin } from "../src/modules/auth/oidc/entities/oidc-login.entity.js";
import { EmailToken } from "../src/modules/auth/entities/email-token.entity.js";
import { MfaAuthenticator } from "../src/modules/auth/mfa/entities/mfa-authenticator.entity.js";
import { MfaRecoveryCode } from "../src/modules/auth/mfa/entities/mfa-recovery-code.entity.js";
import { MfaFailure } from "../src/modules/auth/mfa/entities/mfa-failure.entity.js";
import { Passkey } from "../src/modules/auth/passkey/entities/passkey.entity.js";
import { PasskeyChallenge } from "../src/modules/auth/passkey/entities/passkey-challenge.entity.js";
import { MagicLink } from "../src/modules/auth/magic-link/entities/magic-link.entity.js";
import { MagicLinkCode } from "../src/modules/auth/magic-link/entities/magic-link-code.entity.js";
import { Handoff } from "../src/modules/auth/magic-link/entities/handoff.entity.js";

describe("CustomAuthenticationStore contract", () => {
    const maxPending = 10;

    let app: INestApplication<App>;
    let store: CustomAuthenticationStore;
    let orm: MikroORM;
    let em: EntityManager;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        store = app.get(CustomAuthenticationStore);
        orm = app.get(MikroORM);
        em = orm.em.fork();

        (store as any).maxPending = maxPending;

        await orm.schema.clear();
        await orm.schema.update();
    });

    afterAll(async () => {
        await app.close();
    });

    const emptyStore: AuthenticationStoreFactory = async () => {
        // Limpa o contexto de entidades gerenciadas.
        em.clear();

        // Remove os dados de testes anteriores.
        await em.nativeDelete(RefreshToken, {});
        await em.nativeDelete(AppSession, {});
        await em.nativeDelete(UserIdentity, {});
        await em.nativeDelete(OidcLogin, {});
        await em.nativeDelete(EmailToken, {});
        await em.nativeDelete(MfaAuthenticator, {});
        await em.nativeDelete(MfaRecoveryCode, {});
        await em.nativeDelete(MfaFailure, {});
        await em.nativeDelete(Passkey, {});
        await em.nativeDelete(PasskeyChallenge, {});
        await em.nativeDelete(MagicLink, {});
        await em.nativeDelete(MagicLinkCode, {});
        await em.nativeDelete(Handoff, {});
        await em.nativeDelete(User, {});

        em.clear();

        return {
            sessions: store,
            refreshTokens: store,
            oidcStates: store,
            emailTokens: store,
            mfa: store,
            passkeys: store,
            magicLinks: store,
            magicLinkCodes: store,
            handoffs: store,
        };
    };

    for (const testCase of authenticationStoreContract(emptyStore, {
        concurrent: true,
        contracts: [
            "refreshTokens",
            "sessions",
            "oidcStates",
            "emailTokens",
            "mfa",
            "passkeys",
            "magicLinks",
            "magicLinkCodes",
            "handoffs",
        ],
        maxPending,
    })) {
        it(testCase.name, testCase.run);
    }

    it("registers both stores in AuthenticationStorage", () => {
        const storage = app.get(AuthenticationStorage);

        expect(storage.sessions).toBe(store);
        expect(storage.refreshTokens).toBe(store);
    });
});
