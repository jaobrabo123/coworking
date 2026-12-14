import { QueryResultDto } from "../../../common/dto/query-result.dto.js";
import { PublicAmenityDto } from "./public-amenity.dto.js";

export class AmenityQueryResultDto extends QueryResultDto<PublicAmenityDto> {
    data: PublicAmenityDto[];
}
