import { Entity, Enum, OneToMany, Property } from "@mikro-orm/decorators/legacy";
import { GenericEntity } from "../../../common/entities/generic.entity.js";
import { Role } from "../../../common/enums/role.enum.js";
import { Collection } from "@mikro-orm/core";
import { Booking } from "../../booking/entities/booking.entity.js";
import { UserIdentity } from "./user-identity.entity.js";

@Entity()
export class User extends GenericEntity {
    @Property({ length: 150 })
    name: string;

    @Property({ length: 150 })
    normalizedName: string;

    @Property({ length: 255, unique: true })
    email: string;

    @Property({ type: "varchar", length: 255, nullable: true })
    passwordHash?: string | null;

    @Enum({ items: () => Role, defaultRaw: "'MEMBER'" })
    role = Role.MEMBER;

    @Property({ defaultRaw: "false" })
    emailVerified = false;

    @OneToMany(() => Booking, "user")
    bookings = new Collection<Booking>(this);

    @OneToMany(() => UserIdentity, "user")
    identities = new Collection<UserIdentity>(this);
}
