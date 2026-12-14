import { Type } from "class-transformer";
import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto.js";
import {
    ArrayMaxSize,
    IsArray,
    IsDate,
    IsInt,
    IsOptional,
    IsPositive,
    IsString,
    IsUUID,
    MaxLength,
    Validate,
} from "class-validator";
import { IsHalfHourConstraint } from "../../../common/decorators/is-half-hour-constraint.decorator.js";
import { StringToArray } from "../../../common/decorators/string-to-array.decorator.js";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Deduplicate } from "../../../common/decorators/deduplicate.decorator.js";
import { Trim } from "../../../common/decorators/trim.decorator.js";

export class SearchRoomQueryDto extends PaginationQueryDto {
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    availableFrom?: Date;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    availableTo?: Date;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    capacity?: number;

    @ApiPropertyOptional({
        type: String,
        example: "uuid-1,uuid-2",
        format: "",
    })
    @IsOptional()
    @StringToArray()
    @Deduplicate()
    @IsArray()
    @ArrayMaxSize(20)
    @IsUUID(4, { each: true })
    amenities?: string[];

    @IsOptional()
    @IsString()
    @Trim()
    @MaxLength(150)
    name?: string;
}
