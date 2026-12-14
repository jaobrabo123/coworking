import { Entity, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
@Index({ properties: ["familyId"] })
@Index({ properties: ["userId"] })
@Index({ properties: ["familyExpiresAt"] })
export class RefreshToken {
    @PrimaryKey()
    id: string;

    @Property()
    familyId: string;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;

    @Property()
    familyExpiresAt: Date;

    @Property({ nullable: true, type: "timestamptz" })
    usedAt?: Date | null;

    @Property()
    revoked = false;

    @Property({ type: "jsonb", nullable: true })
    claims?: Record<string, unknown> | null;

    @Property()
    userId: string;
}
