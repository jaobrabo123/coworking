import { QueryResultDto } from "../../../common/dto/query-result.dto.js";
import { PublicBookingDto, PublicBookingWithUserDto } from "./public-booking.dto.js";

export class BookingQueryResultDto extends QueryResultDto<PublicBookingDto> {
    data: PublicBookingDto[];
}

export class BookingWithUserQueryResultDto extends QueryResultDto<PublicBookingWithUserDto> {
    data: PublicBookingWithUserDto[];
}
