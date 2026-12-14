import { IsNotEmpty, IsString, MaxLength } from "class-validator";
import { Trim } from "../../../common/decorators/trim.decorator.js";

export class CreateAmenityDto {
    @IsString()
    @Trim()
    @IsNotEmpty()
    @MaxLength(150)
    name: string;
}
