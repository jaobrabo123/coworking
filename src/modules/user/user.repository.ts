import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { DynamicMethod, MethodOptions } from "vsrepo";
import { User } from "./entities/user.entity.js";
import { MyOrmTypes } from "../../common/types/my-orm-types.type.js";
import { UserIdentity } from "./entities/user-identity.entity.js";
type UserOptions = MethodOptions<User, MyOrmTypes>;

@Injectable()
export class UserRepository extends VSRepositoryBase<User, string, MyOrmTypes>() {
    private get em() {
        return this.getDbClient();
    }

    @DynamicMethod()
    existsByEmail: (email: string, options?: UserOptions) => Promise<boolean>;

    @DynamicMethod()
    findOneByEmail: (email: string, options?: UserOptions) => Promise<User | null>;

    @DynamicMethod({ proxyTo: "findOneByIdentitiesSomeProviderAndIdentitiesSomeSubject" })
    findOneByIdentity: (provider: string, subject: string, options?: UserOptions) => Promise<User | null>;

    async linkIdentity(user: User | string, provider: string, subject: string): Promise<User | null> {
        const existing = typeof user === "string" ? await this.get(user) : user;

        if (!existing) return null;

        existing.identities.add(this.em.create(UserIdentity, { provider, subject, user: existing }, { partial: true }));

        await this.em.flush();

        return existing;
    }

    async markEmailVerified(id: string, email: string): Promise<boolean> {
        const updated = await this.updateMany({ id, email: email.toLowerCase() }, { emailVerified: true });
        return updated > 0;
    }
}
