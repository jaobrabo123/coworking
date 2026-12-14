import { Entity, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

@Entity()
export class MfaAuthenticator {
    @PrimaryKey()
    userId: string;

    @Property()
    secret: string;

    @Property()
    confirmed: boolean;

    @Property({ type: "text", nullable: true })
    pendingSecret?: string | null;

    @Property({ type: "int", nullable: true })
    lastUsedStep?: number | null;
}
