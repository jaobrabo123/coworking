import { Entity, ManyToMany, OneToMany, Property, Unique } from "@mikro-orm/decorators/legacy";
import { GenericEntity } from "../../../common/entities/generic.entity.js";
import { Amenity } from "../../amenity/entities/amenity.entity.js";
import { Collection } from "@mikro-orm/core";
import { Booking } from "../../booking/entities/booking.entity.js";

@Entity()
@Unique({ properties: ["normalizedName"], where: { deletedAt: null } })
export class Room extends GenericEntity {
    @Property({ length: 150 })
    name: string;

    @Property({ length: 150 })
    normalizedName: string;

    @Property({ type: "smallint" })
    capacity: number;

    @Property()
    hourlyPriceCents: number;

    @Property({ defaultRaw: "true" })
    active = true;

    @Property({ nullable: true, type: "timestamptz", runtimeType: "Date" })
    deletedAt?: Date | null;

    @ManyToMany(() => Amenity, undefined, { pivotTable: "amenity_rooms" })
    amenities = new Collection<Amenity>(this);

    @OneToMany(() => Booking, "room", { orphanRemoval: true })
    bookings = new Collection<Booking>(this);
}
