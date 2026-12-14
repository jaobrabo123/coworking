import { Injectable } from "@nestjs/common";
import { Room } from "../entities/room.entity.js";
import { PublicRoomDto, PublicRoomWithoutAmenitiesDto } from "../dto/public-room.dto.js";
import { AmenityMapper } from "../../amenity/mappers/amenity.mapper.js";

@Injectable()
export class RoomMapper {
    constructor(private readonly amenityMapper: AmenityMapper) {}

    toPublicRoomDto(room: Room): PublicRoomDto {
        return {
            id: room.id,
            active: room.active,
            amenities: room.amenities?.map(a => this.amenityMapper.toPublicAmenityDto(a)) ?? [],
            capacity: room.capacity,
            hourlyPriceCents: room.hourlyPriceCents,
            name: room.name,
        };
    }

    toPublicRoomWithoutAmenitiesDto({
        id,
        active,
        capacity,
        hourlyPriceCents,
        name,
    }: Room): PublicRoomWithoutAmenitiesDto {
        return { id, active, capacity, hourlyPriceCents, name };
    }
}
