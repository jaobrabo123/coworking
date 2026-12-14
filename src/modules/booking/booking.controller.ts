import { Controller, Get, Post, Body, Query, Patch, Param, HttpCode, HttpStatus } from "@nestjs/common";
import { BookingService } from "./booking.service.js";
import { CreateBookingDto } from "./dto/create-booking.dto.js";
import { Can } from "@nestjs/authorization";
import { CurrentUser } from "@nestjs/authentication";
import { User } from "../user/entities/user.entity.js";
import { AdminSearchBookingQueryDto, SearchBookingQueryDto } from "./dto/search-booking-query.dto.js";
import { BookingQueryResultDto } from "./dto/booking-query-result.dto.js";
import { PublicBookingDto } from "./dto/public-booking.dto.js";
import { BookingPolicy } from "./booking.policy.js";
import { ParseUUIDv4Pipe } from "../../common/pipes/parse-uuid-v4.pipe.js";

@Can.Anyone()
@Controller("booking")
export class BookingController {
    constructor(private readonly bookingService: BookingService) {}

    @Post()
    create(@Body() createBookingDto: CreateBookingDto, @CurrentUser() user: User): Promise<PublicBookingDto> {
        return this.bookingService.create(createBookingDto, user);
    }

    @Get()
    @Can(BookingPolicy, "findAll")
    findAll(@Query() query: AdminSearchBookingQueryDto) {
        return this.bookingService.findAll(query);
    }

    @Get("me")
    findAllMy(@Query() query: SearchBookingQueryDto, @CurrentUser() user: User): Promise<BookingQueryResultDto> {
        return this.bookingService.findAllMy(query, user);
    }

    @Patch(":id/cancel")
    @HttpCode(HttpStatus.NO_CONTENT)
    cancel(@Param("id", ParseUUIDv4Pipe) id: string, @CurrentUser() user: User): Promise<void> {
        return this.bookingService.cancel(id, user);
    }

    @Patch(":id/confirm")
    @HttpCode(HttpStatus.NO_CONTENT)
    @Can(BookingPolicy, "confirm")
    confirm(@Param("id", ParseUUIDv4Pipe) id: string): Promise<void> {
        return this.bookingService.confirm(id);
    }
}
