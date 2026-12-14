import { Entity, ManyToOne, Property, Unique } from "@mikro-orm/decorators/legacy";
import { GenericEntity } from "../../../common/entities/generic.entity.js";
import { User } from "./user.entity.js";
import type { Ref } from "@mikro-orm/core";

@Entity()
@Unique({ properties: ["provider", "subject"] })
export class UserIdentity extends GenericEntity {
    @Property()
    provider: string;

    @Property()
    subject: string;

    @ManyToOne(() => User)
    user: Ref<User>;
}
