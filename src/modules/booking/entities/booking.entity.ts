import { Entity, Enum, ManyToOne, Property } from "@mikro-orm/decorators/legacy";
import { GenericEntity } from "../../../common/entities/generic.entity.js";
import { BookingStatus } from "../enums/booking-status.enum.js";
import { User } from "../../user/entities/user.entity.js";
import type { Ref } from "@mikro-orm/core";
import { Room } from "../../room/entities/room.entity.js";

@Entity()
export class Booking extends GenericEntity {
    @Property()
    startsAt: Date;

    @Property()
    endsAt: Date;

    @Enum({ items: () => BookingStatus, defaultRaw: "'PENDING'" })
    status = BookingStatus.PENDING;

    @Property()
    totalCents: number;

    @ManyToOne(() => User)
    user: Ref<User>;

    @ManyToOne(() => Room)
    room: Ref<Room>;
}
