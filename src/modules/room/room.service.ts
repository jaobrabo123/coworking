import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoomDto } from "./dto/create-room.dto.js";
import { UpdateRoomDto } from "./dto/update-room.dto.js";
import { RoomRepository } from "./room.repository.js";
import { SearchRoomQueryDto } from "./dto/search-room-query.dto.js";
import { VSRepoWhere } from "vsrepo";
import { Room } from "./entities/room.entity.js";
import { BookingStatus } from "../booking/enums/booking-status.enum.js";
import { RoomMapper } from "./mappers/room.mapper.js";
import { RoomQueryResultDto } from "./dto/room-query-result.dto.js";
import { PublicRoomDto } from "./dto/public-room.dto.js";
import { AmenityRepository } from "../amenity/amenity.repository.js";
import { Transactional } from "@vsrepo/nestjs";
import { normalizeString, toArray } from "../../common/utils/format.utils.js";
import { LockMode } from "@mikro-orm/core";
import { BookingRepository } from "../booking/booking.repository.js";

@Injectable()
export class RoomService {
    constructor(
        private readonly roomRepository: RoomRepository,
        private readonly roomMapper: RoomMapper,
        private readonly amenityRepository: AmenityRepository,
        private readonly bookingRepository: BookingRepository,
    ) {}

    private assertExists<T>(room: T): asserts room is NonNullable<T> {
        if (!room) throw new NotFoundException("Room not found");
    }

    private async assertNormalizedNameIsAvailable(normalizedName: string): Promise<void> {
        const exists = await this.roomRepository.existsByNormalizedName(normalizedName);
        if (exists) throw new ConflictException("A room with this name already exists");
    }

    @Transactional()
    async create(dto: CreateRoomDto): Promise<PublicRoomDto> {
        const normalizedName = normalizeString(dto.name);

        await this.assertNormalizedNameIsAvailable(normalizedName);

        const amenities = await this.amenityRepository.persistManyByNames(dto.amenities);

        const created = await this.roomRepository.save(
            { ...dto, normalizedName, amenities },
            { relations: { amenities: true } },
        );

        return this.roomMapper.toPublicRoomDto(created);
    }

    async findAll({
        limit,
        amenities,
        availableFrom,
        availableTo,
        capacity,
        cursor,
        name,
    }: SearchRoomQueryDto): Promise<RoomQueryResultDto> {
        const where: VSRepoWhere<Room> = {};

        if (amenities?.length) {
            // * Só pra garantir que não vai sobrescrever se depois mudar a montagem do where
            where.AND = where.AND ? toArray(where.AND) : [];
            where.AND.push(...amenities.map(a => ({ amenities: { _some: { id: a } } })));
        }
        if (availableFrom || availableTo) {
            if (!availableFrom || !availableTo) {
                throw new BadRequestException("availableFrom and availableTo must be provided together");
            }
            if (availableFrom.getTime() >= availableTo.getTime()) {
                throw new BadRequestException("'availableFrom' must be earlier than 'availableTo'");
            }

            where.bookings = {
                _none: {
                    status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
                    startsAt: { lt: availableTo },
                    endsAt: { gt: availableFrom },
                },
            };
        }
        if (capacity) where.capacity = { gte: capacity };
        if (name) where.normalizedName = { contains: normalizeString(name), ignoreCase: true };

        const { items, hasNextPage, endCursor, totalCount } = await this.roomRepository
            .createQueryBuilder()
            .relations({ amenities: true })
            .where(where)
            .limit(limit)
            .orderBy({ id: "asc" })
            .after(cursor)
            .getCursorResult({ count: true });

        return {
            data: items.map(r => this.roomMapper.toPublicRoomDto(r)),
            nextCursor: endCursor,
            hasNextPage,
            totalCount,
        };
    }

    async findOne(id: string): Promise<PublicRoomDto> {
        const room = await this.roomRepository.get(id, { relations: { amenities: true } });
        this.assertExists(room);
        return this.roomMapper.toPublicRoomDto(room);
    }

    @Transactional()
    async update(id: string, dto: UpdateRoomDto): Promise<PublicRoomDto> {
        const room = await this.roomRepository.get(id);
        this.assertExists(room);

        const normalizedName = dto.name ? normalizeString(dto.name) : undefined;

        if (normalizedName && normalizedName !== room.normalizedName) {
            await this.assertNormalizedNameIsAvailable(normalizedName);
        }

        const amenities = dto.amenities && (await this.amenityRepository.persistManyByNames(dto.amenities));

        const updated = await this.roomRepository.patch(
            id,
            { ...dto, normalizedName, amenities },
            { relations: { amenities: true } },
        );

        return this.roomMapper.toPublicRoomDto(updated);
    }

    @Transactional()
    async remove(id: string): Promise<void> {
        const room = await this.roomRepository.get(id, {
            select: { id: true },
            adapterOptions: { lockMode: LockMode.PESSIMISTIC_WRITE },
        });
        this.assertExists(room);

        const booking = await this.bookingRepository.findOneByRoomAndEndsAtAfterAndStatusIn(
            room.id,
            new Date(),
            [BookingStatus.PENDING, BookingStatus.CONFIRMED],
            { select: { id: true } },
        );

        if (booking) {
            throw new ConflictException("You cannot remove a room that has a pending or confirmed booking");
        }

        await this.roomRepository.softRemove(id);
    }
}
