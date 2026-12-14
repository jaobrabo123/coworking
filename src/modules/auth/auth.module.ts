import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { UserModule } from "../user/user.module.js";
import { SessionAuth } from "./session-auth.provider.js";
import { AppSession } from "./entities/app-session.entity.js";
import { RefreshToken } from "./tokens/entities/refresh-token.entity.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { CustomAuthenticationStore } from "./custom-authentication.store.js";
import { AccountLinker } from "./oidc/account-linker.provider.js";
import { OidcLogin } from "./oidc/entities/oidc-login.entity.js";
import { EmailVerificationMailer } from "./email-verification/email-verification.mailer.js";
import { EmailVerificationController } from "./email-verification/email-verification.controller.js";
import { TokensController } from "./tokens/tokens.controller.js";
import { OidcController } from "./oidc/oidc.controller.js";
import { SessionMapper } from "./mappers/session.mapper.js";
import { PasswordResetMailer } from "./password-reset/password-reset.mailer.js";
import { PasswordResetController } from "./password-reset/password-reset.controller.js";
import { EmailTokenRepository } from "./repositories/email-token.repository.js";
import { EmailToken } from "./entities/email-token.entity.js";
import { MfaController } from "./mfa/mfa.controller.js";
import { vsForFeature } from "../../common/utils/vs-for-feature.utils.js";
import { MfaAuthenticator } from "./mfa/entities/mfa-authenticator.entity.js";
import { MfaRecoveryCode } from "./mfa/entities/mfa-recovery-code.entity.js";
import { MfaFailure } from "./mfa/entities/mfa-failure.entity.js";
import { MfaAuthenticatorRepository } from "./mfa/repositories/mfa-authenticator.repository.js";
import { MfaRecoveryCodeRepository } from "./mfa/repositories/mfa-recovery-code.repository.js";
import { MfaFailureRepository } from "./mfa/repositories/mfa-failure.repository.js";
import { PasskeyAccounts } from "./passkey/passkey-accounts.provider.js";
import { PasskeyController } from "./passkey/passkey.controller.js";
import { Passkey } from "./passkey/entities/passkey.entity.js";
import { PasskeyChallenge } from "./passkey/entities/passkey-challenge.entity.js";
import { PasskeyRepository } from "./passkey/repositories/passkey.repository.js";
import { PasskeyChallengeRepository } from "./passkey/repositories/passkey-challenge.repository.js";
import { PasskeyMapper } from "./passkey/mappers/passkey.mapper.js";
import { RefreshTokenRepository } from "./tokens/repositories/refresh-token.repository.js";
import { JwtAuth } from "./tokens/jwt-auth.provider.js";
import { OidcLoginRepository } from "./oidc/repositories/oidc-login.repository.js";
import { MagicLinkMailer } from "./magic-link/magic-link.mailer.js";
import { MagicLinkController } from "./magic-link/magic-link.controller.js";
import { MagicLinkRepository } from "./magic-link/repositories/magic-link.repository.js";
import { MagicLink } from "./magic-link/entities/magic-link.entity.js";
import { MagicLinkCodeRepository } from "./magic-link/repositories/magic-link-code.repository.js";
import { MagicLinkCode } from "./magic-link/entities/magic-link-code.entity.js";
import { Handoff } from "./magic-link/entities/handoff.entity.js";
import { HandoffRepository } from "./magic-link/repositories/handoff.repository.js";

@Module({
    imports: [
        UserModule,
        vsForFeature<AppSession>({ entityName: AppSession.name, config: { entity: AppSession } }),
        vsForFeature<RefreshToken>({ entityName: RefreshToken.name, config: { entity: RefreshToken } }),
        vsForFeature<OidcLogin>({ entityName: OidcLogin.name, config: { entity: OidcLogin } }),
        vsForFeature<EmailToken>({ entityName: EmailToken.name, config: { entity: EmailToken } }),
        vsForFeature<MfaAuthenticator>({ entityName: MfaAuthenticator.name, config: { entity: MfaAuthenticator } }),
        vsForFeature<MfaRecoveryCode>({ entityName: MfaRecoveryCode.name, config: { entity: MfaRecoveryCode } }),
        vsForFeature<MfaFailure>({ entityName: MfaFailure.name, config: { entity: MfaFailure } }),
        vsForFeature<Passkey>({ entityName: Passkey.name, config: { entity: Passkey } }),
        vsForFeature<PasskeyChallenge>({ entityName: PasskeyChallenge.name, config: { entity: PasskeyChallenge } }),
        vsForFeature<MagicLink>({ entityName: MagicLink.name, config: { entity: MagicLink } }),
        vsForFeature<MagicLinkCode>({ entityName: MagicLinkCode.name, config: { entity: MagicLinkCode } }),
        vsForFeature<Handoff>({ entityName: Handoff.name, config: { entity: Handoff } }),
    ],
    controllers: [
        AuthController,
        EmailVerificationController,
        TokensController,
        OidcController,
        PasswordResetController,
        MfaController,
        PasskeyController,
        MagicLinkController,
    ],
    providers: [
        SessionAuth,
        JwtAuth,
        AuthService,
        SessionRepository,
        RefreshTokenRepository,
        CustomAuthenticationStore,
        AccountLinker,
        OidcLoginRepository,
        EmailVerificationMailer,
        SessionMapper,
        PasswordResetMailer,
        EmailTokenRepository,
        MfaAuthenticatorRepository,
        MfaRecoveryCodeRepository,
        MfaFailureRepository,
        PasskeyAccounts,
        PasskeyRepository,
        PasskeyChallengeRepository,
        PasskeyMapper,
        MagicLinkMailer,
        MagicLinkRepository,
        MagicLinkCodeRepository,
        HandoffRepository,
    ],
})
export class AuthModule {}
