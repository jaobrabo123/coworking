import { IsNotEmpty, IsString } from "class-validator";
import { Trim } from "../../../common/decorators/trim.decorator.js";
import { EmailDto } from "./email.dto.js";

export class LoginDto extends EmailDto {
    @IsString()
    @Trim()
    @IsNotEmpty()
    password: string;
}
