import { MfaRequiredDto } from "../../mfa/dto/mfa-required.dto.js";

export class MagikLinkLoginResponseDto extends MfaRequiredDto {
    redirectTo: string;
}
