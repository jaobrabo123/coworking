import { Body, Controller, HttpCode, HttpStatus, Post, UnauthorizedException } from "@nestjs/common";
import { MagicLinkService, Public } from "@nestjs/authentication";
import { TokenDto } from "../dto/token.dto.js";
import { MagikLinkRequestDto } from "./dto/magic-link-request.dto.js";
import { MagikLinkLoginResponseDto } from "./dto/magic-link-login-response.dto.js";
import { LoginCodeDto } from "../dto/login-code.dto.js";
import { MagicLinkHandoffDto } from "./dto/magic-link-handoff.dto.js";
import { RedirectToResponseDto } from "../dto/redirect-to-response.dto.js";

@Public()
@Controller("auth/magic-link")
export class MagicLinkController {
    constructor(private readonly magicLinkService: MagicLinkService) {}

    @Post()
    @HttpCode(HttpStatus.ACCEPTED)
    async request(@Body() dto: MagikLinkRequestDto): Promise<void> {
        await this.magicLinkService.create(dto.email, { redirectTo: dto.redirectTo, handoff: dto.handoff });
    }

    // Called by the page the link opens, which POSTs the token from its URL.
    @Post("consume")
    @HttpCode(HttpStatus.OK)
    async consume(@Body() dto: TokenDto): Promise<MagikLinkLoginResponseDto> {
        // A link opened in another browser throws MagicLinkError, which the module
        // answers: a 401 telling the customer to open it where they asked for it.
        const result = await this.magicLinkService.consume(dto.token);
        if (!result) throw new UnauthorizedException("Invalid or expired link");
        return { redirectTo: result.redirectTo ?? "/", mfaRequired: result.session.mfa === "pending" };
    }

    @Post("code")
    @HttpCode(HttpStatus.OK)
    async code(@Body() dto: LoginCodeDto): Promise<MagikLinkLoginResponseDto> {
        const result = await this.magicLinkService.consumeCode(dto.email, dto.code);
        if (!result) {
            throw new UnauthorizedException("Invalid or expired code");
        }
        return { redirectTo: result.redirectTo ?? "/", mfaRequired: result.session.mfa === "pending" };
    }

    // Called by the page that a link made for the app opens, with what the link's URL carries.
    @Post("handoff")
    @HttpCode(HttpStatus.OK)
    async handOff(@Body() dto: MagicLinkHandoffDto): Promise<RedirectToResponseDto> {
        const result = await this.magicLinkService.handOff(dto.token, dto.handoff);
        if (!result) throw new UnauthorizedException("Invalid or expired link");
        return { redirectTo: result.redirectUri };
    }
}
