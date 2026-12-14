import { Injectable } from "@nestjs/common";
import { User } from "../entities/user.entity.js";
import { PublicUserDto } from "../dto/public-user.dto.js";

@Injectable()
export class UserMapper {
    toPublicUserDto(user: User): PublicUserDto {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            emailVerified: user.emailVerified,
        };
    }
}
