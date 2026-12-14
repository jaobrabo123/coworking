import {
    AuthenticationStorage,
    EmailTokenPurpose,
    EmailTokenRecord,
    EmailTokenStore,
    HandoffRecord,
    HandoffStore,
    MagicLinkCodeRecord,
    MagicLinkCodeStore,
    MagicLinkRecord,
    MagicLinkStore,
    MfaStore,
    OidcStateStore,
    OidcTransaction,
    PasskeyChallengeRecord,
    PasskeyRecord,
    PasskeyStore,
    RefreshTokenRecord,
    RefreshTokenStore,
    SessionRecord,
    SessionStore,
    TotpRecord,
} from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";
import { SessionRepository } from "./repositories/session.repository.js";
import { LockMode, raw } from "@mikro-orm/postgresql";
import { Transactional } from "@vsrepo/nestjs";
import { RefreshToken } from "./tokens/entities/refresh-token.entity.js";
import { EmailTokenRepository } from "./repositories/email-token.repository.js";
import type { MethodOptions, VSRepoWhere } from "vsrepo";
import { MfaAuthenticatorRepository } from "./mfa/repositories/mfa-authenticator.repository.js";
import { MfaAuthenticator } from "./mfa/entities/mfa-authenticator.entity.js";
import { MfaRecoveryCodeRepository } from "./mfa/repositories/mfa-recovery-code.repository.js";
import { MfaFailureRepository } from "./mfa/repositories/mfa-failure.repository.js";
import { PasskeyChallengeRepository } from "./passkey/repositories/passkey-challenge.repository.js";
import { PasskeyRepository } from "./passkey/repositories/passkey.repository.js";
import { RefreshTokenRepository } from "./tokens/repositories/refresh-token.repository.js";
import { OidcLoginRepository } from "./oidc/repositories/oidc-login.repository.js";
import { MagicLinkRepository } from "./magic-link/repositories/magic-link.repository.js";
import { MagicLinkCodeRepository } from "./magic-link/repositories/magic-link-code.repository.js";
import { MagicLinkCode } from "./magic-link/entities/magic-link-code.entity.js";
import { HandoffRepository } from "./magic-link/repositories/handoff.repository.js";

@Injectable()
export class CustomAuthenticationStore
    implements
        SessionStore,
        RefreshTokenStore,
        OidcStateStore,
        EmailTokenStore,
        MfaStore,
        PasskeyStore,
        MagicLinkStore,
        MagicLinkCodeStore,
        HandoffStore
{
    /** Pending links and logins kept per table: anyone can create them. */
    protected readonly maxPending: number = 100_000;

    constructor(
        private readonly sessionRepository: SessionRepository,
        private readonly refreshTokenRepository: RefreshTokenRepository,
        private readonly oidcLoginRepository: OidcLoginRepository,
        private readonly emailTokenRepository: EmailTokenRepository,
        private readonly mfaAuthenticatorRepository: MfaAuthenticatorRepository,
        private readonly mfaRecoveryCodeRepository: MfaRecoveryCodeRepository,
        private readonly mfaFailureRepository: MfaFailureRepository,
        private readonly passkeyChallengeRepository: PasskeyChallengeRepository,
        private readonly passkeyRepository: PasskeyRepository,
        private readonly magicLinkRepository: MagicLinkRepository,
        private readonly magicLinkCodeRepository: MagicLinkCodeRepository,
        private readonly handoffRepository: HandoffRepository,
        storage: AuthenticationStorage,
    ) {
        storage.registerSource({
            sessions: this,
            refreshTokens: this,
            oidcStates: this,
            emailTokens: this,
            mfa: this,
            passkeys: this,
            magicLinks: this,
            magicLinkCodes: this,
            handoffs: this,
        });
    }

    // Sessions

    async getSession(id: string): Promise<SessionRecord | undefined> {
        const session = await this.sessionRepository.get(id);

        if (!session) return undefined;

        return withoutNulls(session);
    }

    async createSession(record: SessionRecord): Promise<void> {
        await this.sessionRepository.createMany([record]);
        await this.sessionRepository.deleteManyByExpiresAtLte(record.createdAt);
    }

    async touchSession(id: string, lastActiveAt: Date): Promise<void> {
        await this.sessionRepository.updateManyByIdAndLastActiveAtBefore(id, lastActiveAt, { lastActiveAt });
    }

    async deleteSession(id: string): Promise<boolean> {
        const deleted = await this.sessionRepository.deleteManyById(id);
        return deleted > 0;
    }

    async listUserSessions(userId: string): Promise<SessionRecord[]> {
        const sessions = await this.sessionRepository.findByUserId(userId);
        return sessions.map(withoutNulls);
    }

    async deleteUserSessions(userId: string): Promise<void> {
        await this.sessionRepository.deleteManyByUserId(userId);
    }

    // Refresh tokens

    async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
        const refreshToken = await this.refreshTokenRepository.get(id);

        if (!refreshToken) return undefined;

        const { revoked: _, ...record } = refreshToken;

        return withoutNulls(record);
    }

    @Transactional()
    private async revokeRefreshTokensExpired(createdAt: Date): Promise<void> {
        const locked = await this.refreshTokenRepository.findByFamilyExpiresAtLteOrderById(createdAt, {
            select: { id: true },
            adapterOptions: { lockMode: LockMode.PESSIMISTIC_WRITE },
        });

        if (locked.length === 0) return;

        await this.refreshTokenRepository.deleteManyByIdIn(locked.map(l => l.id));
    }

    async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
        await this.refreshTokenRepository.createMany([record]);
        await this.revokeRefreshTokensExpired(record.createdAt);
    }

    async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
        const updated = await this.refreshTokenRepository.updateManyByIdAndUsedAtIsNull(id, { usedAt: at });
        return updated > 0;
    }

    async revokeRefreshTokenFamily(familyId: string): Promise<void> {
        await this.revokeRefreshTokens({ familyId });
    }

    isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
        return this.refreshTokenRepository.existsByFamilyIdAndRevokedIsTrue(familyId);
    }

    async revokeUserRefreshTokens(userId: string): Promise<void> {
        await this.revokeRefreshTokens({ userId });
    }

    @Transactional()
    private async revokeRefreshTokens(where: VSRepoWhere<RefreshToken>): Promise<void> {
        const locked = await this.refreshTokenRepository.find(where, {
            order: { id: "asc" },
            select: { id: true },
            adapterOptions: { lockMode: LockMode.PESSIMISTIC_WRITE },
        });

        if (locked.length === 0) return;

        await this.refreshTokenRepository.updateManyByIdIn(
            locked.map(l => l.id),
            { revoked: true },
        );
    }

    // MFA

    async getTotp(userId: string): Promise<TotpRecord | undefined> {
        // `saveTotp()` writes through a raw query builder, bypassing the EntityManager, so a cached
        // entity could still hold the previous values. Always read the current row from the database.
        const authenticator = await this.mfaAuthenticatorRepository.get(userId, {
            adapterOptions: { refresh: true },
        });
        if (!authenticator) return undefined;

        const { userId: _, ...totp } = authenticator;
        return withoutNulls(totp);
    }

    async saveTotp(userId: string, record: TotpRecord | null): Promise<void> {
        if (!record) {
            await this.mfaAuthenticatorRepository.deleteManyByUserId(userId);
            return;
        }
        const values = {
            secret: record.secret,
            confirmed: record.confirmed,
            pendingSecret: record.pendingSecret ?? null,
        };
        await this.mfaAuthenticatorRepository
            .getDbClient()
            .createQueryBuilder(MfaAuthenticator)
            .insert({ userId, ...values, lastUsedStep: record.lastUsedStep })
            .onConflict("userId")
            .merge({
                ...values,
                lastUsedStep: raw("greatest(mfa_authenticator.last_used_step, excluded.last_used_step)"),
            })
            .execute();
    }

    async claimTotpStep(userId: string, step: number): Promise<boolean> {
        const updated = await this.mfaAuthenticatorRepository.updateManyByLastUsedStepIsNullOrLastUsedStepLtANDUserIdIs(
            step,
            userId,
            { lastUsedStep: step },
        );

        return updated === 1;
    }

    @Transactional()
    async saveRecoveryCodes(userId: string, hashes: string[]): Promise<void> {
        await this.mfaRecoveryCodeRepository.deleteManyByUserId(userId);
        if (hashes.length > 0) {
            await this.mfaRecoveryCodeRepository.createMany(
                [...new Set(hashes)].map(codeHash => ({ userId, codeHash })),
            );
        }
    }

    async consumeRecoveryCode(userId: string, hash: string): Promise<boolean> {
        const consumed = await this.mfaRecoveryCodeRepository.deleteManyByUserIdAndCodeHash(userId, hash);
        return consumed === 1;
    }

    countRecoveryCodes(userId: string): Promise<number> {
        return this.mfaRecoveryCodeRepository.countByUserId(userId);
    }

    async recordMfaFailure(userId: string, windowMs: number, now: number): Promise<number> {
        await this.mfaFailureRepository.createMany([{ userId, failedAt: new Date(now) }]);
        const failures = await this.countMfaFailures(userId, windowMs, now);
        await this.mfaFailureRepository.deleteManyByFailedAtLte(new Date(now - windowMs));
        return failures;
    }

    countMfaFailures(userId: string, windowMs: number, now: number): Promise<number> {
        return this.mfaFailureRepository.countByUserIdAndFailedAtAfter(userId, new Date(now - windowMs));
    }

    async clearMfaFailures(userId: string): Promise<void> {
        await this.mfaFailureRepository.deleteManyByUserId(userId);
    }

    // Magic links

    async saveMagicLink(record: MagicLinkRecord): Promise<void> {
        await this.magicLinkRepository.createMany([record]);
        await this.trim(this.magicLinkRepository, record.createdAt);
    }

    async consumeMagicLink(id: string): Promise<MagicLinkRecord | undefined> {
        const [record] = await this.magicLinkRepository.deleteManyReturningById(id);
        return record && withoutNulls(record);
    }

    // Magic Link Codes

    async saveMagicLinkCode(record: MagicLinkCodeRecord, maxPerEmail: number): Promise<boolean> {
        // Insert, then count, each committed on its own (no transaction): every code counts itself
        // and all those saved before it, so parallel requests can't all slip under the cap.
        await this.magicLinkCodeRepository.createMany([record]);
        await this.trim(this.magicLinkCodeRepository, record.createdAt);

        const count = await this.magicLinkCodeRepository.countByEmail(record.email);
        if (count <= maxPerEmail) return true;

        await this.magicLinkCodeRepository.deleteManyById(record.id);
        return false;
    }

    attemptMagicLinkCodes(key: string): Promise<MagicLinkCodeRecord[]> {
        return this.magicLinkCodeRepository
            .getDbClient()
            .createQueryBuilder(MagicLinkCode)
            .update({ attempts: raw("attempts + 1") })
            .where({ key })
            .returning("*")
            .execute("all");
    }

    async deleteMagicLinkCode(id: string): Promise<void> {
        await this.magicLinkCodeRepository.deleteManyById(id);
    }

    // Handoffs

    async saveHandoff(record: HandoffRecord): Promise<void> {
        await this.handoffRepository.createMany([record]);
        await this.trim(this.handoffRepository, record.createdAt);
    }

    async getHandoff(id: string): Promise<HandoffRecord | undefined> {
        const handoff = await this.handoffRepository.get(id);
        return handoff ? withoutNulls(handoff) : undefined;
    }

    async consumeHandoff(id: string): Promise<HandoffRecord | undefined> {
        const [removed] = await this.handoffRepository.deleteManyReturningById(id);
        return removed && withoutNulls(removed);
    }

    // OIDC

    async saveOidcState({ link, ...login }: OidcTransaction): Promise<void> {
        await this.oidcLoginRepository.createMany([
            { ...login, linkUserId: link?.userId, linkSessionId: link?.sessionId },
        ]);
        await this.trim(this.oidcLoginRepository, login.createdAt);
    }

    async consumeOidcState(state: string): Promise<OidcTransaction | undefined> {
        const [oidc] = await this.oidcLoginRepository.deleteManyReturningByState(state);
        if (!oidc) return undefined;

        const { linkUserId, linkSessionId, ...login } = withoutNulls(oidc);
        return linkUserId && linkSessionId
            ? { ...login, link: { userId: linkUserId, sessionId: linkSessionId } }
            : login;
    }

    // Password reset and email verification links

    async saveEmailToken(record: EmailTokenRecord): Promise<void> {
        await this.emailTokenRepository.createMany([record]);
        await this.trim(this.emailTokenRepository, record.createdAt);
    }

    async consumeEmailToken(id: string, purpose: EmailTokenPurpose): Promise<EmailTokenRecord | undefined> {
        const [token] = await this.emailTokenRepository.deleteManyReturningByIdAndPurpose(id, purpose);
        return token && withoutNulls(token);
    }

    async deleteUserEmailTokens(userId: string, purpose: EmailTokenPurpose): Promise<void> {
        await this.emailTokenRepository.deleteManyByUserIdAndPurpose(userId, purpose);
    }

    // Passkey

    async savePasskeyChallenge(record: PasskeyChallengeRecord): Promise<void> {
        await this.passkeyChallengeRepository.createMany([record]);
        await this.trim(this.passkeyChallengeRepository, record.createdAt);
    }

    async consumePasskeyChallenge(id: string): Promise<PasskeyChallengeRecord | undefined> {
        const [challenge] = await this.passkeyChallengeRepository.deleteManyReturningById(id);
        return challenge && withoutNulls(challenge);
    }

    async savePasskey(record: PasskeyRecord): Promise<void> {
        await this.passkeyRepository.createMany([record]);
    }

    async getPasskey(id: string): Promise<PasskeyRecord | undefined> {
        const passkey = await this.passkeyRepository.get(id);
        return passkey ? withoutNulls(passkey) : undefined;
    }

    async listUserPasskeys(userId: string): Promise<PasskeyRecord[]> {
        const passkeys = await this.passkeyRepository.findByUserIdOrderByCreatedAt(userId);
        return passkeys.map(withoutNulls);
    }

    async touchPasskey(id: string, counter: number, usedAt: Date): Promise<boolean> {
        const updated = await this.passkeyRepository.updateMany(
            { id, counter: counter === 0 ? 0 : { lt: counter } },
            { counter, lastUsedAt: usedAt },
        );
        return updated > 0;
    }

    async deletePasskey(id: string, userId: string): Promise<boolean> {
        const removed = await this.passkeyRepository.deleteManyByIdAndUserId(id, userId);
        return removed > 0;
    }

    private async trim(repository: TrimmableRepository, now: Date): Promise<void> {
        await repository.deleteManyByExpiresAtLte(now);
        const cutoff = await repository.findOne(
            {},
            { order: { expiresAt: "DESC" }, pagination: { offset: this.maxPending }, select: { expiresAt: true } },
        );
        if (cutoff) {
            await repository.deleteManyByExpiresAtLte(cutoff.expiresAt);
        }
    }
}

interface TrimmableRepository {
    deleteManyByExpiresAtLte(expiresAt: Date): Promise<number>;
    findOne(
        where?: VSRepoWhere<{ expiresAt: Date }>,
        options?: MethodOptions<{ expiresAt: Date }>,
    ): Promise<{ expiresAt: Date } | null>;
}

type WithoutNulls<T> = { [K in keyof T as null extends T[K] ? never : K]: T[K] } & {
    [K in keyof T as null extends T[K] ? K : never]?: Exclude<T[K], null>;
};

function withoutNulls<T extends object>(row: T): WithoutNulls<T> {
    return Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)) as WithoutNulls<T>;
}
