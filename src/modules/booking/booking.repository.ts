import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Booking } from "./entities/booking.entity.js";
import { MyOrmTypes } from "../../common/types/my-orm-types.type.js";
import { DeepPartial, DynamicMethod, MethodOptions, VSLogLevel } from "vsrepo";
import { BookingStatus } from "./enums/booking-status.enum.js";

type BookingOptions = MethodOptions<Booking, MyOrmTypes>;

@Injectable()
export class BookingRepository extends VSRepositoryBase<Booking, string, MyOrmTypes>({ logLevel: VSLogLevel.WARN }) {
    @DynamicMethod()
    findOneByRoomAndEndsAtAfterAndStatusIn: (
        roomId: string,
        endsAt: Date,
        status: BookingStatus[],
        options?: BookingOptions,
    ) => Promise<Booking | null>;

    @DynamicMethod()
    updateManyByIdAndStatusIn: (
        id: string,
        status: BookingStatus[],
        data: DeepPartial<Booking>,
        options?: BookingOptions,
    ) => Promise<number>;
}
