import { Injectable } from "@nestjs/common";
import { OccupancyRawResult } from "../interfaces/occupancy-raw-result.interface.js";
import { OccupancyResultDto } from "../dto/occuppancy-result.dto.js";

@Injectable()
export class ReportsMapper {
    toOccupancyResultDto({
        bookedHours,
        bookingsCount,
        name,
        roomId,
        totalCents,
    }: OccupancyRawResult): OccupancyResultDto {
        return {
            name,
            roomId,
            bookedHours: Number(bookedHours),
            bookingsCount: Number(bookingsCount),
            totalCents: Number(totalCents),
        };
    }
}
