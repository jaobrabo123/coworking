import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { CreateUserDto } from "../user/dto/create-user.dto.js";
import { PublicUserDto } from "../user/dto/public-user.dto.js";
import { PasswordHasher } from "@nestjs/authentication";
import { User } from "../user/entities/user.entity.js";
import { LoginDto } from "./dto/login.dto.js";
import { UserMapper } from "../user/mappers/user.mapper.js";
import { normalizeString } from "../../common/utils/format.utils.js";
import { UserRepository } from "../user/user.repository.js";

@Injectable()
export class AuthService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly userMapper: UserMapper,
    ) {}

    async register({ email, name, password }: CreateUserDto): Promise<PublicUserDto> {
        const exists = await this.userRepository.existsByEmail(email);
        if (exists) throw new ConflictException("A user with this email already exists");

        return this.userMapper.toPublicUserDto(
            await this.userRepository.create({
                email,
                name,
                normalizedName: normalizeString(name),
                passwordHash: await this.passwordHasher.hash(password),
            }),
        );
    }

    async verify({ email, password }: LoginDto): Promise<User> {
        const user = await this.userRepository.findOneByEmail(email);

        const valid = await this.passwordHasher.verify(password, user?.passwordHash);
        if (!valid || !user?.passwordHash) {
            throw new UnauthorizedException("Invalid credentials");
        }

        if (this.passwordHasher.needsRehash(user.passwordHash)) {
            await this.userRepository.patch(user.id, { passwordHash: await this.passwordHasher.hash(password) });
        }

        return user;
    }
}
