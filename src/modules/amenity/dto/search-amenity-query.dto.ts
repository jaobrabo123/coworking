import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto.js";
import { Trim } from "../../../common/decorators/trim.decorator.js";

export class SearchAmenityQueryDto extends PaginationQueryDto {
    @IsOptional()
    @IsString()
    @Trim()
    @IsNotEmpty()
    @MaxLength(150)
    name?: string;
}
