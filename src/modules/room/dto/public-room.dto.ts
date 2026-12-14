import { OmitType } from "@nestjs/swagger";
import { PublicAmenityDto } from "../../amenity/dto/public-amenity.dto.js";

export class PublicRoomDto {
    id: string;
    name: string;
    capacity: number;
    hourlyPriceCents: number;
    active: boolean;
    amenities: PublicAmenityDto[];
}

export class PublicRoomWithoutAmenitiesDto extends OmitType(PublicRoomDto, ["amenities"]) {}
