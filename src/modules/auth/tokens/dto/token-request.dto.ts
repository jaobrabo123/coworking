import { IsOptional, IsString } from "class-validator";
import { LoginDto } from "../../dto/login.dto.js";

export class TokenRequestDto extends LoginDto {
    @IsOptional()
    @IsString()
    code?: string;

    @IsOptional()
    @IsString()
    recoveryCode?: string;
}
