import { BadRequestException, Injectable } from "@nestjs/common";
import { RoomRepository } from "../room/room.repository.js";
import { OccupancyQueryDto } from "./dto/occupancy-query.dto.js";
import { VSql } from "vsrepo";
import { OccupancyResultDto } from "./dto/occuppancy-result.dto.js";
import { OccupancyRawResult } from "./interfaces/occupancy-raw-result.interface.js";
import { ReportsMapper } from "./mappers/reports.mapper.js";

@Injectable()
export class ReportsService {
    constructor(
        private readonly roomRepository: RoomRepository,
        private readonly reportsMapper: ReportsMapper,
    ) {}

    async getOccupancy({ from, to }: OccupancyQueryDto): Promise<OccupancyResultDto[]> {
        if (from.getTime() > to.getTime()) {
            throw new BadRequestException("'from' must be earlier than 'to'");
        }

        const result = await this.roomRepository
            .createRawQueryBuilder()
            .select(
                'r.id as "roomId"',
                "r.name",
                'count(b.id) as "bookingsCount"',
                'coalesce(round(sum(extract(epoch from (b.ends_at - b.starts_at)) / 3600), 2), 0) as "bookedHours"',
                'coalesce(sum(b.total_cents), 0) as "totalCents"',
            )
            .from("room", "r")
            .leftJoin(
                "booking",
                "b",
                VSql.sql`b.room_id = r.id and b.status = 'CONFIRMED' and b.starts_at >= ${from} and b.starts_at < ${to}`,
            )
            .groupBy("r.id")
            .where("r.deleted_at is null")
            .execute<OccupancyRawResult[]>();

        return result.map(r => this.reportsMapper.toOccupancyResultDto(r));
    }
}
