import { IsStrongPassword } from "class-validator";
import { TokenDto } from "../../dto/token.dto.js";

export class ResetPasswordDto extends TokenDto {
    @IsStrongPassword()
    password: string;
}
