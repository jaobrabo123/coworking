import { PublicRoomWithoutAmenitiesDto } from "../../room/dto/public-room.dto.js";
import { PublicUserDto } from "../../user/dto/public-user.dto.js";
import { BookingStatus } from "../enums/booking-status.enum.js";

export class PublicBookingDto {
    id: string;
    startsAt: Date;
    endsAt: Date;
    status: BookingStatus;
    totalCents: number;
    room: PublicRoomWithoutAmenitiesDto;
}

export class PublicBookingWithUserDto extends PublicBookingDto {
    user: PublicUserDto;
}
