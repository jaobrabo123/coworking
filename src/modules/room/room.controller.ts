import { Controller, Get, Post, Body, Patch, Param, Delete, Query, HttpCode, HttpStatus } from "@nestjs/common";
import { RoomService } from "./room.service.js";
import { CreateRoomDto } from "./dto/create-room.dto.js";
import { UpdateRoomDto } from "./dto/update-room.dto.js";
import { ParseUUIDv4Pipe } from "../../common/pipes/parse-uuid-v4.pipe.js";
import { SearchRoomQueryDto } from "./dto/search-room-query.dto.js";
import { RoomQueryResultDto } from "./dto/room-query-result.dto.js";
import { Can } from "@nestjs/authorization";
import { RoomPolicy } from "./room.policy.js";
import { PublicRoomDto } from "./dto/public-room.dto.js";

@Can.Anyone()
@Controller("room")
export class RoomController {
    constructor(private readonly roomService: RoomService) {}

    @Post()
    @Can(RoomPolicy, "write")
    create(@Body() createRoomDto: CreateRoomDto): Promise<PublicRoomDto> {
        return this.roomService.create(createRoomDto);
    }

    @Get()
    findAll(@Query() query: SearchRoomQueryDto): Promise<RoomQueryResultDto> {
        return this.roomService.findAll(query);
    }

    @Get(":id")
    findOne(@Param("id", ParseUUIDv4Pipe) id: string): Promise<PublicRoomDto> {
        return this.roomService.findOne(id);
    }

    @Patch(":id")
    @Can(RoomPolicy, "write")
    update(@Param("id", ParseUUIDv4Pipe) id: string, @Body() updateRoomDto: UpdateRoomDto): Promise<PublicRoomDto> {
        return this.roomService.update(id, updateRoomDto);
    }

    @Delete(":id")
    @Can(RoomPolicy, "write")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id", ParseUUIDv4Pipe) id: string): Promise<void> {
        return this.roomService.remove(id);
    }
}
