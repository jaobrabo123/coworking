import { BigIntType } from "@mikro-orm/core";
import { Entity, Enum, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import type { PasskeyAlgorithm } from "@nestjs/authentication";

@Entity()
@Index({ properties: ["userId"] })
export class Passkey {
    @PrimaryKey()
    id: string;

    @Property()
    userId: string;

    @Property()
    userHandle: string;

    @Property()
    publicKey: string;

    @Enum({ items: ["ES256", "RS256", "EdDSA"] satisfies PasskeyAlgorithm[] })
    algorithm: PasskeyAlgorithm;

    @Property({ type: new BigIntType("number") })
    counter: number;

    @Property({ type: "text", array: true, nullable: true })
    transports?: string[] | null;

    @Property()
    createdAt: Date;

    @Property({ type: "timestamptz", nullable: true })
    lastUsedAt?: Date | null;
}
