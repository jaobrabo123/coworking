import { PrimaryKey, Property } from "@mikro-orm/decorators/legacy";

export class GenericEntity {
    @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
    id: string = crypto.randomUUID();

    @Property({ defaultRaw: "now()" })
    createdAt = new Date();

    @Property({ defaultRaw: "now()", onUpdate: () => new Date() })
    updatedAt = new Date();
}
