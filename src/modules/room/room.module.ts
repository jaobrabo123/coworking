import { forwardRef, Module } from "@nestjs/common";
import { RoomService } from "./room.service.js";
import { RoomController } from "./room.controller.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { Room } from "./entities/room.entity.js";
import { RoomRepository } from "./room.repository.js";
import { VSLogLevel } from "vsrepo";
import { AmenityModule } from "../amenity/amenity.module.js";
import { RoomMapper } from "./mappers/room.mapper.js";
import { RoomPolicy } from "./room.policy.js";
import { BookingModule } from "../booking/booking.module.js";

@Module({
    imports: [
        VSRepositoryModule.forFeature<MikroOrmAdapter<Room>>({ config: { entity: Room, logLevel: VSLogLevel.WARN } }),
        AmenityModule,
        forwardRef(() => BookingModule),
    ],
    controllers: [RoomController],
    providers: [RoomService, RoomRepository, RoomMapper, RoomPolicy],
    exports: [RoomRepository, RoomMapper],
})
export class RoomModule {}
