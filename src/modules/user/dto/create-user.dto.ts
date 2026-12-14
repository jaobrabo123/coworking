import { IsEmail, IsString, IsStrongPassword, MaxLength, MinLength } from "class-validator";
import { Trim } from "../../../common/decorators/trim.decorator.js";
import { ToLowerCase } from "../../../common/decorators/to-lower-case.decorator.js";

export class CreateUserDto {
    @IsString()
    @Trim()
    @MinLength(2)
    @MaxLength(150)
    name: string;

    @IsEmail()
    @ToLowerCase()
    email: string;

    @IsStrongPassword()
    password: string;
}
