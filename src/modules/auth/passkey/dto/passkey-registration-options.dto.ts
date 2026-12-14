import { PasskeyRegistrationOptions } from "@nestjs/authentication";
import { PasskeyDescriptorDto } from "./passkey-descriptor.dto.js";

export class PasskeyRpDto {
    id: string;
    name: string;
}

export class PasskeyUserDto {
    id: string;
    name: string;
    displayName: string;
}

export class PasskeyPubKeyCredParamsDto {
    type: "public-key";
    alg: number;
}

export class PasskeyAuthenticatorSelectionDto {
    residentKey: "required";
    userVerification: "required" | "preferred" | "discouraged";
}

export class PasskeyRegistrationOptionsDto implements PasskeyRegistrationOptions {
    rp: PasskeyRpDto;
    user: PasskeyUserDto;
    challenge: string;
    pubKeyCredParams: PasskeyPubKeyCredParamsDto[];
    timeout: number;
    attestation: "none";
    excludeCredentials: PasskeyDescriptorDto[];
    authenticatorSelection: PasskeyAuthenticatorSelectionDto;
}
