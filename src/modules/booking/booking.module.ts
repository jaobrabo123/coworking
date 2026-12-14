import { forwardRef, Module } from "@nestjs/common";
import { BookingService } from "./booking.service.js";
import { BookingController } from "./booking.controller.js";
import { BookingRepository } from "./booking.repository.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { Booking } from "./entities/booking.entity.js";
import { RoomModule } from "../room/room.module.js";
import { UserModule } from "../user/user.module.js";
import { BookingMapper } from "./mappers/booking.mapper.js";
import { BookingPolicy } from "./booking.policy.js";

@Module({
    imports: [
        VSRepositoryModule.forFeature<MikroOrmAdapter<Booking>>({ config: { entity: Booking } }),
        forwardRef(() => RoomModule),
        UserModule,
    ],
    controllers: [BookingController],
    providers: [BookingService, BookingRepository, BookingMapper, BookingPolicy],
    exports: [BookingRepository],
})
export class BookingModule {}
