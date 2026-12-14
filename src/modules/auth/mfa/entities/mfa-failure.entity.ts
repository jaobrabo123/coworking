import { Entity, Index, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
@Index({ properties: ["userId", "failedAt"] })
@Index({ properties: ["failedAt"] })
export class MfaFailure {
    @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
    id: string = crypto.randomUUID();

    @Property()
    userId: string;

    @Property()
    failedAt: Date;
}
