import { Entity, PrimaryKey, Property, Unique } from "@mikro-orm/decorators/legacy";

@Entity()
@Unique({ properties: ["userId", "codeHash"] })
export class MfaRecoveryCode {
    @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
    id: string = crypto.randomUUID();

    @Property()
    userId: string;

    @Property()
    codeHash: string;
}
