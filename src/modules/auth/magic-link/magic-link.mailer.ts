import { ForbiddenException, Injectable } from "@nestjs/common";
import { AuthenticationRegistry, MagicLinkHandler, type MagicLink } from "@nestjs/authentication";
import { Mailer, type Mailable } from "@nestjs/mail";
import { UserRepository } from "../../user/user.repository.js";
import { nameFromEmail, normalizeString } from "../../../common/utils/format.utils.js";

@Injectable()
export class MagicLinkMail implements Mailable<MagicLink> {
    render({ url, code }: MagicLink) {
        return {
            subject: code ? `${code} is your sign-in code` : "Your sign-in link",
            template: code ? "magic-link-code" : "magic-link",
            context: { url, code },
        };
    }
}

@Injectable()
export class MagicLinkMailer extends MagicLinkHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly mailer: Mailer,
        registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerHandler("magicLink", this);
    }

    async send(link: MagicLink) {
        await this.mailer.send(MagicLinkMail, { to: link.email, data: link });
    }

    // Runs when the link is used, which proves the address. The account returned
    // carries its stored `email`, and signs in only if the link went to that address.
    async resolveUser(email: string) {
        const user = await this.userRepository.findOneByEmail(email);
        if (!user) {
            const name = nameFromEmail(email, 150);
            // Passwordless sign-up. Return null instead to refuse unknown addresses.
            return this.userRepository.create({
                email,
                name,
                normalizedName: normalizeString(name),
                emailVerified: true,
            });
        }
        // A password account whose address nobody confirmed: whoever chose that
        // password may not own the address. Resetting the password proves both.
        if (!user.emailVerified) {
            throw new ForbiddenException("Sign in with your password, or reset it");
        }
        return user;
    }
}
