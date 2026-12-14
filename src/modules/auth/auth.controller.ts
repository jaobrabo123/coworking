import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    Post,
    UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { CreateUserDto } from "../user/dto/create-user.dto.js";
import { PublicUserDto } from "../user/dto/public-user.dto.js";
import {
    Authenticate,
    CurrentSession,
    CurrentUser,
    EmailVerificationService,
    Public,
    type SessionRecord,
    SessionService,
    SignInService,
} from "@nestjs/authentication";
import { LoginDto } from "./dto/login.dto.js";
import { hours, minutes, SkipThrottle, Throttle } from "@nestjs/throttler";
import { SessionMapper } from "./mappers/session.mapper.js";
import { PublicSessionDto } from "./dto/public-session.dto.js";
import { MfaRequiredDto } from "./mfa/dto/mfa-required.dto.js";
import { Can } from "@nestjs/authorization";

@Public()
@Can.Anyone()
@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly signInService: SignInService,
        private readonly sessionService: SessionService,
        private readonly emailVerificationService: EmailVerificationService,
        private readonly sessionMapper: SessionMapper,
    ) {}

    @SkipThrottle({ account: true })
    @Throttle({ default: { limit: 15, ttl: hours(1) } })
    @Post("register")
    async register(@Body() dto: CreateUserDto): Promise<PublicUserDto> {
        const user = await this.authService.register(dto);
        await this.signInService.signIn(user.id, { method: "password" });
        await this.emailVerificationService.send(user);
        return user;
    }

    @Throttle({
        default: { limit: 30, ttl: minutes(15) },
        account: { limit: 10, ttl: minutes(15) },
    })
    @Post("login")
    @HttpCode(HttpStatus.OK)
    async signIn(@Body() dto: LoginDto): Promise<MfaRequiredDto> {
        const user = await this.authService.verify(dto);
        const { session } = await this.signInService.signIn(user.id, { method: "password" });
        return { mfaRequired: session.mfa === "pending" };
    }

    @Post("logout")
    @HttpCode(HttpStatus.NO_CONTENT)
    async signOut(): Promise<void> {
        if (!(await this.signInService.signOut())) {
            throw new UnauthorizedException("You are not signed in");
        }
    }

    @Authenticate()
    @Post("logout-everywhere")
    @HttpCode(HttpStatus.NO_CONTENT)
    async signOutEverywhere(@CurrentUser("id") userId: string): Promise<void> {
        await this.signInService.signOutEverywhere(userId);
    }

    @Authenticate()
    @Get("sessions")
    async list(
        @CurrentUser("id") userId: string,
        @CurrentSession() current: SessionRecord,
    ): Promise<PublicSessionDto[]> {
        const sessions = await this.sessionService.list(userId);
        return sessions.map(ses => this.sessionMapper.toPublicSessionDto(ses, current.id));
    }

    // revoke() only ends a session of this user: another customer's id is a 404.
    @Authenticate()
    @Delete("sessions/:id")
    @HttpCode(HttpStatus.NO_CONTENT)
    async revoke(@CurrentUser("id") userId: string, @Param("id") id: string): Promise<void> {
        if (!(await this.sessionService.revoke(id, { userId }))) {
            throw new NotFoundException("Session not found.");
        }
    }
}
