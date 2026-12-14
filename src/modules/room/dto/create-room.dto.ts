import {
    ArrayMaxSize,
    IsArray,
    IsBoolean,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsPositive,
    IsString,
    MaxLength,
} from "class-validator";
import { Trim } from "../../../common/decorators/trim.decorator.js";
import { Deduplicate } from "../../../common/decorators/deduplicate.decorator.js";

export class CreateRoomDto {
    @IsString()
    @Trim()
    @IsNotEmpty()
    @MaxLength(150)
    name: string;

    @IsInt()
    @IsPositive()
    capacity: number;

    @IsInt()
    @IsPositive()
    hourlyPriceCents: number;

    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsArray()
    @ArrayMaxSize(20)
    @Deduplicate()
    @Trim(true)
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    @MaxLength(150, { each: true })
    amenities: string[];
}
