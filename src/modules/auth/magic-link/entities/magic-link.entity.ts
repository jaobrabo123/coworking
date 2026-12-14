import { Entity, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
@Index({ properties: ["expiresAt"] })
export class MagicLink {
    @PrimaryKey()
    id: string;

    @Property()
    email: string;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;

    @Property({ type: "text", nullable: true })
    redirectTo?: string | null;
}
