import { IsOptional, IsString, ValidateNested } from "class-validator";
import { EmailDto } from "../../dto/email.dto.js";
import { HandoffRequestDto } from "./handoff-request.dto.js";
import { Type } from "class-transformer";

export class MagikLinkRequestDto extends EmailDto {
    @IsOptional()
    @IsString()
    redirectTo?: string;

    @IsOptional()
    @Type(() => HandoffRequestDto)
    @ValidateNested()
    handoff?: HandoffRequestDto;
}
