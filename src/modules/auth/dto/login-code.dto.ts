import { IsString } from "class-validator";
import { EmailDto } from "./email.dto.js";

export class LoginCodeDto extends EmailDto {
    @IsString()
    code: string;
}
