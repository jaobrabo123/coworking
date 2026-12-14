import { Injectable } from "@nestjs/common";
import { RoomMapper } from "../../room/mappers/room.mapper.js";
import { Booking } from "../entities/booking.entity.js";
import { PublicBookingDto, PublicBookingWithUserDto } from "../dto/public-booking.dto.js";
import { UserMapper } from "../../user/mappers/user.mapper.js";
import { toEntity } from "../../../common/utils/mikro-orm.utils.js";

@Injectable()
export class BookingMapper {
    constructor(
        private readonly roomMapper: RoomMapper,
        private readonly userMapper: UserMapper,
    ) {}

    toPublicBookingDto({ id, room, startsAt, endsAt, status, totalCents }: Booking): PublicBookingDto {
        return {
            id,
            endsAt,
            startsAt,
            status,
            totalCents,
            room: this.roomMapper.toPublicRoomWithoutAmenitiesDto(toEntity(room)),
        };
    }

    toPublicBookingWithUserDto(booking: Booking): PublicBookingWithUserDto {
        return {
            ...this.toPublicBookingDto(booking),
            user: this.userMapper.toPublicUserDto(toEntity(booking.user)),
        };
    }
}
