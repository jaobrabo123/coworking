import { Entity, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
export class Handoff {
    @PrimaryKey()
    id: string;

    @Property()
    userId: string;

    @Property()
    codeChallenge: string;

    @Property({ type: "text", nullable: true })
    method?: string | null;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;
}
