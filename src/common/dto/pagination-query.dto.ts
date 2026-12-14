import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsPositive, IsString, Max } from "class-validator";

export class PaginationQueryDto {
    @IsOptional()
    @IsString()
    cursor?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @IsPositive()
    @Max(50)
    limit: number = 9;
}
