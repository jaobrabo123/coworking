import { Entity, Enum, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import type { EmailTokenPurpose } from "@nestjs/authentication";

@Entity()
@Index({ properties: ["purpose"] })
@Index({ properties: ["expiresAt"] })
export class EmailToken {
    @PrimaryKey()
    id: string;

    @Enum({ items: ["password-reset", "email-verification"] satisfies EmailTokenPurpose[] })
    purpose: EmailTokenPurpose;

    @Property()
    userId: string;

    @Property()
    email: string;

    @Property({ type: "text", nullable: true })
    fingerprint?: string | null;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;
}
