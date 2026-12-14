import { Entity, Enum, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import type { PasskeyChallengeRecord } from "@nestjs/authentication";

@Entity()
@Index({ properties: "expiresAt" })
export class PasskeyChallenge {
    @PrimaryKey()
    id: string;

    @Enum({ items: ["registration", "authentication"] satisfies PasskeyChallengeRecord["type"][] })
    type: PasskeyChallengeRecord["type"];

    @Property({ type: "text", nullable: true })
    userId: string;

    @Property({ type: "text", nullable: true })
    userHandle: string;

    @Property()
    createdAt: Date;

    @Property()
    expiresAt: Date;
}
