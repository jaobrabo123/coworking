import { Injectable } from "@nestjs/common";
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from "@nestjs/authentication";
import { UserRepository } from "../../user/user.repository.js";
import { User } from "../../user/entities/user.entity.js";

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
    constructor(
        private readonly userRepository: UserRepository,
        registry: AuthenticationRegistry,
    ) {
        // The key, issuer and audience come from the `accessToken` options.
        super();
        // Second in the chain, after SessionAuth (order 0).
        registry.registerProvider(this, { order: 1 });
    }

    // Called after the signature and claims checked out.
    // Returning null (the user was deleted) rejects the token.
    validate({ sub }: JwtClaims) {
        return sub ? this.userRepository.get(sub) : null;
    }
}
