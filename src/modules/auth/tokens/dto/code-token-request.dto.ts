import { IsOptional, IsString } from "class-validator";
import { LoginCodeDto } from "../../dto/login-code.dto.js";

export class CodeTokenRequestDto extends LoginCodeDto {
    @IsOptional()
    @IsString()
    totp?: string;

    @IsOptional()
    @IsString()
    recoveryCode?: string;
}
