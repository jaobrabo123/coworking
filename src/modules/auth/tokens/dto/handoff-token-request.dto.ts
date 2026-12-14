import { IsOptional, IsString } from "class-validator";

export class HandoffTokenRequestDto {
    @IsString()
    code: string;

    @IsString()
    codeVerifier: string;

    @IsOptional()
    @IsString()
    totp?: string;

    @IsOptional()
    @IsString()
    recoveryCode?: string;
}
