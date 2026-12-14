import { Module } from "@nestjs/common";
import { ReportsService } from "./reports.service.js";
import { ReportsController } from "./reports.controller.js";
import { ReportsPolicy } from "./reports,policy.js";
import { RoomModule } from "../room/room.module.js";
import { ReportsMapper } from "./mappers/reports.mapper.js";

@Module({
    imports: [RoomModule],
    controllers: [ReportsController],
    providers: [ReportsService, ReportsPolicy, ReportsMapper],
})
export class ReportsModule {}
