import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    UnauthorizedException,
} from "@nestjs/common";
import {
    CurrentUser,
    type PasskeyAuthenticationResponse,
    type PasskeyRegistrationResponse,
    PasskeyService,
    Public,
} from "@nestjs/authentication";
import { User } from "../../user/entities/user.entity.js";
import { Can } from "@nestjs/authorization";
import { PublicPasskeyDto } from "./dto/public-passkey.dto.js";
import { PasskeyAuthenticationOptionsDto } from "./dto/passkey-authentication-options.dto.js";
import { PasskeyRegistrationOptionsDto } from "./dto/passkey-registration-options.dto.js";
import { MfaRequiredDto } from "../mfa/dto/mfa-required.dto.js";
import { PasskeyMapper } from "./mappers/passkey.mapper.js";

@Can.Anyone()
@Controller("auth/passkeys")
export class PasskeyController {
    constructor(
        private readonly passkeyService: PasskeyService,
        private readonly passkeyMapper: PasskeyMapper,
    ) {}

    // A signed-in customer adds a passkey to their account.
    @Post("registration/options")
    @HttpCode(HttpStatus.OK)
    registrationOptions(@CurrentUser() user: User): Promise<PasskeyRegistrationOptionsDto> {
        return this.passkeyService.registrationOptions({ id: user.id, name: user.email });
    }

    // A registration the service refuses throws PasskeyError, which the module answers with a 401.
    @Post("registration")
    async register(@CurrentUser() user: User, @Body() body: PasskeyRegistrationResponse): Promise<PublicPasskeyDto> {
        const passkey = await this.passkeyService.verifyRegistration(user.id, body);
        return this.passkeyMapper.toPublicPasskeyDto(passkey);
    }

    @Get()
    async list(@CurrentUser() user: User): Promise<PublicPasskeyDto[]> {
        const passkeys = await this.passkeyService.listPasskeys(user.id);
        return passkeys.map(p => this.passkeyMapper.toPublicPasskeyDto(p));
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@CurrentUser() user: User, @Param("id") id: string): Promise<void> {
        await this.passkeyService.removePasskey(user.id, id);
    }

    // Anyone can ask to sign in: the browser offers the passkeys it holds for the site.
    @Public()
    @Post("authentication/options")
    @HttpCode(HttpStatus.OK)
    authenticationOptions(): Promise<PasskeyAuthenticationOptionsDto> {
        return this.passkeyService.authenticationOptions();
    }

    @Public()
    @Post("authentication")
    @HttpCode(HttpStatus.OK)
    async authenticate(@Body() body: PasskeyAuthenticationResponse): Promise<MfaRequiredDto> {
        const result = await this.passkeyService.authenticate(body);
        if (!result) throw new UnauthorizedException("Passkey refused");
        return { mfaRequired: result.session.mfa === "pending" };
    }

    @Post("confirm")
    @HttpCode(HttpStatus.NO_CONTENT)
    async confirm(@CurrentUser() user: User, @Body() body: PasskeyAuthenticationResponse): Promise<void> {
        const proof = await this.passkeyService.verifyAuthentication(body, { userId: user.id });
        if (!proof) throw new UnauthorizedException("Passkey refused");

        // proof.userVerified says whether the device checked the customer, not only that someone was there.
    }
}
