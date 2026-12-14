import { HandoffService, MagicLinkService, Public, TokenService } from "@nestjs/authentication";
import { Body, Controller, HttpCode, HttpStatus, Post, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "../auth.service.js";
import { minutes, Throttle } from "@nestjs/throttler";
import { TokenPairDto } from "./dto/token-pair.dto.js";
import { RefreshDto } from "./dto/refresh.dto.js";
import { TokenRequestDto } from "./dto/token-request.dto.js";
import { CodeTokenRequestDto } from "./dto/code-token-request.dto.js";
import { HandoffTokenRequestDto } from "./dto/handoff-token-request.dto.js";

@Public()
@Controller("auth/token")
export class TokensController {
    constructor(
        private readonly authService: AuthService,
        private readonly tokenService: TokenService,
        private readonly magicLinkService: MagicLinkService,
        private readonly handoffService: HandoffService,
    ) {}

    @Throttle({
        default: { limit: 30, ttl: minutes(15) },
        account: { limit: 10, ttl: minutes(15) },
    })
    @Post()
    @HttpCode(HttpStatus.OK)
    async issue(@Body() dto: TokenRequestDto): Promise<TokenPairDto> {
        const user = await this.authService.verify(dto);
        return this.tokenService.issue(user.id, {
            method: "password",
            claims: { amr: ["pwd"] },
            // Checked only for customers with an authenticator.
            secondFactor: { code: dto.code, recoveryCode: dto.recoveryCode },
        });
    }

    @Throttle({
        default: { limit: 10, ttl: minutes(10) },
    })
    @Post("refresh")
    @HttpCode(HttpStatus.OK)
    refresh(@Body() dto: RefreshDto): Promise<TokenPairDto> {
        return this.tokenService.refresh(dto.refreshToken);
    }

    @Post("code")
    @HttpCode(HttpStatus.OK)
    async code(@Body() dto: CodeTokenRequestDto): Promise<TokenPairDto> {
        const tokens = await this.magicLinkService.exchangeCode(dto.email, dto.code, {
            secondFactor: { code: dto.totp, recoveryCode: dto.recoveryCode },
        });
        if (!tokens) throw new UnauthorizedException("Invalid or expired code");
        return tokens;
    }

    @Post("handoff")
    @HttpCode(HttpStatus.OK)
    async handoff(@Body() body: HandoffTokenRequestDto): Promise<TokenPairDto> {
        const tokens = await this.handoffService.exchange(body.code, body.codeVerifier, {
            secondFactor: { code: body.totp, recoveryCode: body.recoveryCode },
        });
        if (!tokens) throw new UnauthorizedException("Invalid or expired code");
        return tokens;
    }
}
