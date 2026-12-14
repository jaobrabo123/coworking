import { ConflictException, ForbiddenException, Injectable } from "@nestjs/common";
import {
    AuthenticationRegistry,
    OidcAccountResolver,
    type OAuthTokens,
    type OidcProfile,
    type OidcResolveContext,
} from "@nestjs/authentication";
import { User } from "../../user/entities/user.entity.js";
import { Transactional } from "@vsrepo/nestjs";
import { nameFromEmail, normalizeString } from "../../../common/utils/format.utils.js";
import { UserRepository } from "../../user/user.repository.js";

@Injectable()
export class AccountLinker extends OidcAccountResolver {
    constructor(
        private readonly userRepository: UserRepository,
        registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerHandler("oidc", this);
    }

    @Transactional()
    async resolveUser(
        profile: OidcProfile,
        _tokens: OAuthTokens,
        { linkTo }: OidcResolveContext,
    ): Promise<User | null> {
        const linked = await this.userRepository.findOneByIdentity(profile.provider, profile.subject);

        // "Connect Google" from the account page: link to the signed-in customer.
        if (linkTo) {
            if (linked && linked.id !== linkTo.id) {
                throw new ConflictException("This Google account belongs to another customer");
            }
            return this.userRepository.linkIdentity(linkTo.id, profile.provider, profile.subject);
        }

        // A returning Google account: sign in the user it is linked to.
        if (linked) {
            return linked;
        }

        // First visit. Trust only an address Google verified, or anyone could
        // claim any account.
        if (!profile.email || !profile.emailVerified) {
            return null; // 403
        }
        const existing = await this.userRepository.findOneByEmail(profile.email);
        if (!existing) {
            const name = (profile.name?.trim() || nameFromEmail(profile.email)).slice(0, 150);
            const user = await this.userRepository.create({
                emailVerified: true,
                email: profile.email,
                name,
                normalizedName: normalizeString(name),
            });
            return this.userRepository.linkIdentity(user, profile.provider, profile.subject);
        }
        // Link by email only if the account's owner proved the address to us too.
        // Otherwise whoever signed up with it, with a password of their choosing,
        // would share the account with the customer.
        if (!existing.emailVerified) {
            throw new ForbiddenException("Sign in with your password, then connect Google from your account");
        }
        return this.userRepository.linkIdentity(existing, profile.provider, profile.subject);
    }
}
