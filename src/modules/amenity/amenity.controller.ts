import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, HttpStatus, Query } from "@nestjs/common";
import { AmenityService } from "./amenity.service.js";
import { CreateAmenityDto } from "./dto/create-amenity.dto.js";
import { UpdateAmenityDto } from "./dto/update-amenity.dto.js";
import { ParseUUIDv4Pipe } from "../../common/pipes/parse-uuid-v4.pipe.js";
import { Can } from "@nestjs/authorization";
import { AmenityPolicy } from "./amenity.policy.js";
import { PublicAmenityDto } from "./dto/public-amenity.dto.js";
import { SearchAmenityQueryDto } from "./dto/search-amenity-query.dto.js";
import { AmenityQueryResultDto } from "./dto/amenity-query-result.dto.js";

@Controller("amenity")
@Can(AmenityPolicy, "manage")
export class AmenityController {
    constructor(private readonly amenityService: AmenityService) {}

    @Post()
    create(@Body() dto: CreateAmenityDto): Promise<PublicAmenityDto> {
        return this.amenityService.create(dto);
    }

    @Get()
    @Can.Anyone()
    findAll(@Query() query: SearchAmenityQueryDto): Promise<AmenityQueryResultDto> {
        return this.amenityService.findAll(query);
    }

    @Patch(":id")
    update(
        @Param("id", ParseUUIDv4Pipe) id: string,
        @Body() updateAmenityDto: UpdateAmenityDto,
    ): Promise<PublicAmenityDto> {
        return this.amenityService.update(id, updateAmenityDto);
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id", ParseUUIDv4Pipe) id: string): Promise<void> {
        return this.amenityService.remove(id);
    }
}
