import { Body, Controller, HttpCode, HttpStatus, Post, UnauthorizedException } from "@nestjs/common";
import {
    Authenticate,
    CurrentSession,
    CurrentUser,
    MfaService,
    Public,
    type SessionRecord,
    SessionService,
    SignInService,
    TokenService,
} from "@nestjs/authentication";
import { User } from "../../user/entities/user.entity.js";
import { Can } from "@nestjs/authorization";
import { MfaEnrollResultDto } from "./dto/mfa-enroll-result.dto.js";
import { MfaCodeDto } from "./dto/mfa-code.dto.js";
import { MfaRecoveryCodesDto } from "./dto/mfa-recovery-codes.dto.js";
import { MfaVerifyResultDto } from "./dto/mfa-verify-result.dto.js";
import { MfaVerifyCodesDto } from "./dto/mfa-verify-codes.dto.js";

@Can.Anyone()
@Controller("auth/mfa")
export class MfaController {
    constructor(
        private readonly mfaService: MfaService,
        private readonly signInService: SignInService,
        private readonly sessionService: SessionService,
        private readonly tokenService: TokenService,
    ) {}

    // Returns the otpauth:// URI for the web app to show as a QR code,
    // and the secret for people who type it in instead.
    @Authenticate({ verifiedEmail: true })
    @Post("enroll")
    enroll(@CurrentUser() user: User): Promise<MfaEnrollResultDto> {
        return this.mfaService.enroll(user.id, user.email);
    }

    // A new phone. The current authenticator keeps working until /confirm
    // receives a code from the new one.
    @Authenticate({ mfa: true })
    @Post("replace")
    replace(@CurrentUser() user: User): Promise<MfaEnrollResultDto> {
        return this.mfaService.enroll(user.id, user.email, { replace: true });
    }

    // The first code proves the authenticator works, and that this browser has
    // it: the session passes the second factor from here on, under a new cookie.
    // Recovery codes are shown once.
    @Authenticate({ verifiedEmail: true })
    @Post("confirm")
    @HttpCode(HttpStatus.OK)
    async confirm(@CurrentUser("id") userId: string, @Body() dto: MfaCodeDto): Promise<MfaRecoveryCodesDto> {
        if (!(await this.signInService.confirmMfa(userId, dto.code))) {
            throw new UnauthorizedException("Invalid code");
        }
        return { recoveryCodes: await this.mfaService.generateRecoveryCodes(userId) };
    }

    // Second step of signing in. A pending session counts as signed in
    // nowhere, so the route is public: completeMfa() reads the session cookie.
    @Public()
    @Post("verify")
    @HttpCode(HttpStatus.OK)
    async verify(@Body() dto: MfaVerifyCodesDto): Promise<MfaVerifyResultDto> {
        const issued = await this.signInService.completeMfa({ code: dto.code, recoveryCode: dto.recoveryCode });
        if (!issued) {
            throw new UnauthorizedException("Invalid code");
        }
        return { mfa: issued.session.mfa };
    }

    // Takes a verified session and a fresh code: a session left signed in on a
    // shared computer isn't enough.
    @Authenticate({ mfa: true })
    @Post("disable")
    @HttpCode(HttpStatus.NO_CONTENT)
    async disable(
        @CurrentUser("id") userId: string,
        @CurrentSession() current: SessionRecord,
        @Body() dto: MfaCodeDto,
    ): Promise<void> {
        if (!(await this.mfaService.verifyTotp(userId, dto.code))) {
            throw new UnauthorizedException("Invalid code");
        }
        await this.mfaService.disable(userId);
        // The other sessions and refresh tokens passed the second factor, and still would.
        await this.sessionService.revokeAll(userId, { except: current.id });
        await this.tokenService.revokeAll(userId);
    }
}
