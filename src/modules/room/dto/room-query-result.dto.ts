import { QueryResultDto } from "../../../common/dto/query-result.dto.js";
import { PublicRoomDto } from "./public-room.dto.js";

export class RoomQueryResultDto extends QueryResultDto<PublicRoomDto> {
    data: PublicRoomDto[];
}
