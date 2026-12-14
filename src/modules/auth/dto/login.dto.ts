import { IsNotEmpty, IsString } from "class-validator";
import { EmailDto } from "./email.dto.js";

export class LoginDto extends EmailDto {
    @IsString()
    @IsNotEmpty()
    password: string;
}
