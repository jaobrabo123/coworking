import { BadRequestException, Body, ConflictException, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { CurrentUser, EmailVerificationService, Public } from "@nestjs/authentication";
import { User } from "../../user/entities/user.entity.js";
import { Can } from "@nestjs/authorization";
import { TokenDto } from "../dto/token.dto.js";

@Can.Anyone()
@Controller("auth/email")
export class EmailVerificationController {
    constructor(private readonly emailVerificationService: EmailVerificationService) {}

    // Called by the page the link opens, which POSTs the token from its URL.
    @Public()
    @Post("verify")
    @HttpCode(HttpStatus.NO_CONTENT)
    async verify(@Body() dto: TokenDto): Promise<void> {
        const verified = await this.emailVerificationService.verify(dto.token);
        if (!verified) {
            throw new BadRequestException("Invalid or expired link");
        }
    }

    // "Send the link again", to the signed-in customer's current address.
    @Post("verification")
    @HttpCode(HttpStatus.ACCEPTED)
    async resend(@CurrentUser() user: User): Promise<void> {
        if (user.emailVerified) {
            throw new ConflictException("Email address already verified");
        }
        await this.emailVerificationService.send(user);
    }
}
