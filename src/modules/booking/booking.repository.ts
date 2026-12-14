import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Booking } from "./entities/booking.entity.js";
import { MyOrmTypes } from "../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions, VSLogLevel } from "vsrepo";
import { BookingStatus } from "./enums/booking-status.enum.js";

@Injectable()
export class BookingRepository extends VSRepositoryBase<Booking, string, MyOrmTypes>({ logLevel: VSLogLevel.WARN }) {
    @DynamicMethod()
    findOneByRoomAndEndsAtAfterAndStatusIn: (
        roomId: string,
        endsAt: Date,
        status: BookingStatus[],
        options?: MethodOptions<Booking, MyOrmTypes>,
    ) => Promise<Booking | null>;
}
