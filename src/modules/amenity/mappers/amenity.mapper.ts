import { Injectable } from "@nestjs/common";
import { Amenity } from "../entities/amenity.entity.js";
import { PublicAmenityDto } from "../dto/public-amenity.dto.js";

@Injectable()
export class AmenityMapper {
    toPublicAmenityDto(amenity: Amenity): PublicAmenityDto {
        return {
            id: amenity.id,
            name: amenity.name,
        };
    }
}
