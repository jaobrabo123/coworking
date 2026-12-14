import { Policy } from "@nestjs/authorization";
import { User } from "../user/entities/user.entity.js";
import { Booking } from "./entities/booking.entity.js";
import { GenericPolicy } from "../../common/policies/generic.policy.js";

@Policy()
export class BookingPolicy extends GenericPolicy {
    findAll(_user: User | null) {
        return false;
    }

    cancel(user: User | null, booking: Booking) {
        return !!(user && booking.user.id === user.id);
    }

    confirm(_user: User | null) {
        return false;
    }
}
