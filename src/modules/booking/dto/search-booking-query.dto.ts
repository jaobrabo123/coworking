import { IsDate, IsEnum, IsOptional, IsUUID, Validate } from "class-validator";
import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto.js";
import { Type } from "class-transformer";
import { IsHalfHourConstraint } from "../../../common/decorators/is-half-hour-constraint.decorator.js";
import { BookingStatus } from "../enums/booking-status.enum.js";

export class SearchBookingQueryDto extends PaginationQueryDto {
    @IsOptional()
    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    from?: Date;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    to?: Date;

    @IsOptional()
    @IsEnum(BookingStatus)
    status?: BookingStatus;
}

export class AdminSearchBookingQueryDto extends SearchBookingQueryDto {
    @IsOptional()
    @IsUUID(4)
    userId?: string;

    @IsOptional()
    @IsUUID(4)
    roomId?: string;
}
