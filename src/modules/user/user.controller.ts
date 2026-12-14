import { Body, Controller, Get, Patch } from "@nestjs/common";
import { UserService } from "./user.service.js";
import { PublicUserDto } from "./dto/public-user.dto.js";
import { Authenticate, CurrentUser, EmailVerificationService } from "@nestjs/authentication";
import { User } from "./entities/user.entity.js";
import { UserMapper } from "./mappers/user.mapper.js";
import { Can } from "@nestjs/authorization";
import { EmailDto } from "../auth/dto/email.dto.js";

@Can.Anyone()
@Controller("user")
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly userMapper: UserMapper,
        private readonly emailVerificationService: EmailVerificationService,
    ) {}

    @Get("me")
    findMe(@CurrentUser() user: User): PublicUserDto {
        return this.userMapper.toPublicUserDto(user);
    }

    // The email address is how an account is recovered: changing it needs a
    // session (or token) that passed the second factor.
    @Authenticate({ mfa: true })
    @Patch("email")
    async changeEmail(@CurrentUser("id") id: string, @Body() dto: EmailDto): Promise<PublicUserDto> {
        const user = await this.userService.changeEmail(id, dto);
        await this.emailVerificationService.send(user);
        return this.userMapper.toPublicUserDto(user);
    }
}
