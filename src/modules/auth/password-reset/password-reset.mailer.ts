import { Injectable } from "@nestjs/common";
import { AuthenticationRegistry, PasswordResetHandler, type PasswordResetLink } from "@nestjs/authentication";
import { Mailer, type Mailable } from "@nestjs/mail";
import { UserRepository } from "../../user/user.repository.js";

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
    render({ url }: PasswordResetLink) {
        return {
            subject: "Reset your password",
            template: "password-reset",
            context: { url },
        };
    }
}

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly mailer: Mailer,
        registry: AuthenticationRegistry,
    ) {
        super();
        registry.registerHandler("passwordReset", this);
    }

    // The link goes to the address the account has stored, and works only while
    // the account keeps that address and this hash: any change invalidates it.
    async findUser(email: string) {
        const found = await this.userRepository.findOneByEmail(email);
        return found && { id: found.id, email: found.email, passwordHash: found.passwordHash ?? null };
    }

    async send(link: PasswordResetLink) {
        await this.mailer.send(PasswordResetMail, { to: link.email, data: link });
    }

    async updatePassword(userId: string, passwordHash: string) {
        await this.userRepository.patch(userId, { passwordHash });
    }
}
