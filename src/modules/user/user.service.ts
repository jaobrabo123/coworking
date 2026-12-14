import { ConflictException, Injectable } from "@nestjs/common";
import { UserRepository } from "./user.repository.js";
import { EmailDto } from "../auth/dto/email.dto.js";
import { User } from "./entities/user.entity.js";

@Injectable()
export class UserService {
    constructor(private readonly userRepository: UserRepository) {}

    async changeEmail(id: string, { email }: EmailDto): Promise<User> {
        if (await this.userRepository.existsByEmail(email)) {
            throw new ConflictException("Email already registered");
        }
        return this.userRepository.patch(id, { email, emailVerified: false });
    }
}
