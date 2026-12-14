import { PasskeyAuthenticationOptions } from "@nestjs/authentication";
import { PasskeyDescriptorDto } from "./passkey-descriptor.dto.js";

export class PasskeyAuthenticationOptionsDto implements PasskeyAuthenticationOptions {
    rpId: string;
    challenge: string;
    timeout: number;
    userVerification: "required" | "preferred" | "discouraged";
    allowCredentials: PasskeyDescriptorDto[];
}
