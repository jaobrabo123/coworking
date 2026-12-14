import { IsEmail } from "class-validator";
import { ToLowerCase } from "../../../common/decorators/to-lower-case.decorator.js";

export class EmailDto {
    @IsEmail()
    @ToLowerCase()
    email: string;
}
