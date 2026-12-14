import { BadRequestException, Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { PasswordResetService, Public } from "@nestjs/authentication";
import { EmailDto } from "../dto/email.dto.js";
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
import { MfaRequiredDto } from "../mfa/dto/mfa-required.dto.js";

@Public()
@Controller("auth/password")
export class PasswordResetController {
    constructor(private readonly passwordResetService: PasswordResetService) {}

    // The same answer, as fast, whether or not the address has an account:
    // request() returns before it looks the address up.
    @Post("forgot")
    @HttpCode(HttpStatus.ACCEPTED)
    forgot(@Body() body: EmailDto): void {
        this.passwordResetService.request(body.email);
    }

    // Called by the page the link opens, with the token from its URL and the new password.
    @Post("reset")
    @HttpCode(HttpStatus.OK)
    async reset(@Body() body: ResetPasswordDto): Promise<MfaRequiredDto> {
        const result = await this.passwordResetService.reset(body.token, body.password, { signIn: true });
        if (!result) {
            throw new BadRequestException("Invalid or expired link");
        }
        return { mfaRequired: result.signedIn?.session.mfa === "pending" };
    }
}
