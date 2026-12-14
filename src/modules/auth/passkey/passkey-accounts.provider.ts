import { Injectable } from "@nestjs/common";
import { AuthenticationRegistry, PasskeyHandler } from "@nestjs/authentication";
import { UserRepository } from "../../user/user.repository.js";

@Injectable()
export class PasskeyAccounts extends PasskeyHandler {
    constructor(
        private readonly userRepository: UserRepository,
        registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerHandler("passkey", this);
    }

    // Return null to refuse: an account that was closed since the passkey was added.
    resolveUser(userId: string) {
        return this.userRepository.get(userId);
    }
}
