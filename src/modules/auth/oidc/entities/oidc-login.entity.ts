import { Entity, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
@Index({ properties: ["expiresAt"] })
export class OidcLogin {
    @PrimaryKey()
    state: string;

    @Property()
    provider: string;

    @Property()
    codeVerifier: string;

    @Property({ nullable: true, type: "text" })
    nonce?: string | null;

    @Property({ nullable: true, type: "text" })
    redirectTo?: string | null;

    @Property({ nullable: true, type: "text" })
    linkUserId?: string | null;

    @Property({ nullable: true, type: "text" })
    linkSessionId?: string | null;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;
}
