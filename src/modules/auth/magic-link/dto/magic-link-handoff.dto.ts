import { Type } from "class-transformer";
import { IsString, ValidateNested } from "class-validator";
import { HandoffRequestDto } from "./handoff-request.dto.js";

export class MagicLinkHandoffDto {
    @IsString()
    token: string;

    @Type(() => HandoffRequestDto)
    @ValidateNested()
    handoff: HandoffRequestDto;
}
