import { Controller, Get, Query } from "@nestjs/common";
import { ReportsService } from "./reports.service.js";
import { Can } from "@nestjs/authorization";
import { ReportsPolicy } from "./reports.policy.js";
import { OccupancyQueryDto } from "./dto/occupancy-query.dto.js";
import { OccupancyResultDto } from "./dto/occuppancy-result.dto.js";

@Controller("reports")
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) {}

    @Get("occupancy")
    @Can(ReportsPolicy, "getOccupancy")
    getOccupancy(@Query() query: OccupancyQueryDto): Promise<OccupancyResultDto[]> {
        return this.reportsService.getOccupancy(query);
    }
}
