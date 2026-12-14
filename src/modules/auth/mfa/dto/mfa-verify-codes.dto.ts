import { IsOptional, IsString } from "class-validator";
import { MfaCodeDto } from "./mfa-code.dto.js";
import { PartialType } from "@nestjs/swagger";

export class MfaVerifyCodesDto extends PartialType(MfaCodeDto) {
    @IsOptional()
    @IsString()
    recoveryCode?: string;
}
