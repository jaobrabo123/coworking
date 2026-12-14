import { HandoffRequest } from "@nestjs/authentication";
import { IsOptional, IsString } from "class-validator";

export class HandoffRequestDto implements HandoffRequest {
    @IsString()
    redirectUri: string;

    @IsString()
    codeChallenge: string;

    @IsOptional()
    @IsString()
    state?: string;
}
