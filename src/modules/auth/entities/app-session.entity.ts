import { Entity, Enum, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import type { MfaState } from "@nestjs/authentication";

@Entity()
@Index({ properties: ["userId"] })
@Index({ properties: ["expiresAt"] })
export class AppSession {
    @PrimaryKey()
    id: string;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;

    @Property()
    lastActiveAt: Date;

    @Enum({ items: ["pending", "verified"] satisfies MfaState[], nullable: true })
    mfa?: MfaState | null;

    @Property({ type: "jsonb", nullable: true })
    metadata?: Record<string, unknown> | null;

    @Property()
    userId: string;
}
