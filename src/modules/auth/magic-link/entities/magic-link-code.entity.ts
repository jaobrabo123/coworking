import { Entity, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
@Index({ properties: ["key"] })
@Index({ properties: ["email"] })
@Index({ properties: ["expiresAt"] })
export class MagicLinkCode {
    @PrimaryKey()
    id: string;

    @Property()
    key: string;

    @Property()
    hash: string;

    @Property()
    linkId: string;

    @Property()
    email: string;

    @Property()
    attempts: number;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;
}
