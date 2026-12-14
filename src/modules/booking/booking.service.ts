import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateBookingDto } from "./dto/create-booking.dto.js";
import { BookingRepository } from "./booking.repository.js";
import { RoomRepository } from "../room/room.repository.js";
import { Transactional } from "@vsrepo/nestjs";
import { BookingStatus } from "./enums/booking-status.enum.js";
import { LockMode } from "@mikro-orm/core";
import { User } from "../user/entities/user.entity.js";
import { AdminSearchBookingQueryDto, SearchBookingQueryDto } from "./dto/search-booking-query.dto.js";
import { BookingMapper } from "./mappers/booking.mapper.js";
import { PublicBookingDto } from "./dto/public-booking.dto.js";
import { VSRepoWhere } from "vsrepo";
import { Booking } from "./entities/booking.entity.js";
import { BookingQueryResultDto, BookingWithUserQueryResultDto } from "./dto/booking-query-result.dto.js";
import { AuthorizationService } from "@nestjs/authorization";
import { BookingPolicy } from "./booking.policy.js";
import { UserRepository } from "../user/user.repository.js";

@Injectable()
export class BookingService {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly roomRepository: RoomRepository,
        private readonly userRepository: UserRepository,
        private readonly bookingMapper: BookingMapper,
        private readonly authorizationService: AuthorizationService,
    ) {}

    private assertExists<T>(booking: T): asserts booking is NonNullable<T> {
        if (!booking) throw new NotFoundException("Booking not found");
    }

    private resolveDurationInHours(startsAt: Date, endsAt: Date): number {
        const endsAtTime = endsAt.getTime();
        const startsAtTime = startsAt.getTime();

        if (startsAtTime >= endsAtTime) {
            throw new BadRequestException("startsAtTime must be lower than endsAt");
        }
        if (startsAtTime < Date.now()) {
            throw new BadRequestException("The reservation cannot be for a date in the past");
        }

        const duration = endsAtTime - startsAtTime;

        if (duration < 1 * 60 * 60 * 1000 || duration > 8 * 60 * 60 * 1000) {
            throw new BadRequestException("The duration must be at least 1 hour and at most 8 hours");
        }

        return duration / 1000 / 60 / 60;
    }

    @Transactional()
    async create({ endsAt, roomId, startsAt }: CreateBookingDto, currentUser: User): Promise<PublicBookingDto> {
        const durationInHours = this.resolveDurationInHours(startsAt, endsAt);

        const user = await this.userRepository.get(currentUser.id, {
            adapterOptions: { lockMode: LockMode.PESSIMISTIC_WRITE },
            select: { id: true },
        });
        if (!user) throw new NotFoundException("User not found");

        const pendingCount = await this.bookingRepository.count({
            user: { _with: { id: user.id } },
            status: BookingStatus.PENDING,
        });

        if (pendingCount >= 3) {
            throw new ConflictException("You can have at most 3 pending reservations at the same time");
        }

        const room = await this.roomRepository.findOneByIdAndActiveIsTrue(roomId, {
            adapterOptions: { lockMode: LockMode.PESSIMISTIC_WRITE },
        });
        if (!room) throw new NotFoundException("Room not found or inactive");

        const conflict = await this.bookingRepository.exists({
            room: { _with: { id: roomId } },
            status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
        });

        if (conflict) {
            throw new ConflictException("There is already a reservation for this room at this time");
        }

        const created = await this.bookingRepository.save({
            startsAt,
            endsAt,
            room,
            user,
            totalCents: Math.round(durationInHours * room.hourlyPriceCents),
        });

        return this.bookingMapper.toPublicBookingDto(created);
    }

    async findAll({
        limit,
        cursor,
        from,
        roomId,
        status,
        to,
        userId,
    }: AdminSearchBookingQueryDto): Promise<BookingWithUserQueryResultDto> {
        const where: VSRepoWhere<Booking> = {};

        if (from) where.endsAt = { gte: from };
        if (to) where.startsAt = { lte: to };
        if (status) where.status = status;
        if (userId) where.user = { _with: { id: userId } };
        if (roomId) where.room = { _with: { id: roomId } };

        const { items, hasNextPage, endCursor, totalCount } = await this.bookingRepository
            .createQueryBuilder()
            .where(where)
            .relations({ room: true, user: true })
            .limit(limit)
            .orderBy([{ createdAt: "desc" }, { id: "asc" }])
            .after(cursor)
            .getCursorResult({ count: true });

        return {
            data: items.map(b => this.bookingMapper.toPublicBookingWithUserDto(b)),
            nextCursor: endCursor,
            hasNextPage,
            totalCount,
        };
    }

    async findAllMy(
        { limit, cursor, from, status, to }: SearchBookingQueryDto,
        me: User,
    ): Promise<BookingQueryResultDto> {
        const where: VSRepoWhere<Booking> = { user: { _with: { id: me.id } } };

        if (from) where.endsAt = { gte: from };
        if (to) where.startsAt = { lte: to };
        if (status) where.status = status;

        const { items, hasNextPage, endCursor, totalCount } = await this.bookingRepository
            .createQueryBuilder()
            .where(where)
            .relations({ room: true })
            .limit(limit)
            .orderBy([{ createdAt: "desc" }, { id: "asc" }])
            .after(cursor)
            .getCursorResult({ count: true });

        return {
            data: items.map(b => this.bookingMapper.toPublicBookingDto(b)),
            nextCursor: endCursor,
            hasNextPage,
            totalCount,
        };
    }

    async cancel(id: string, user: User): Promise<void> {
        const booking = await this.bookingRepository.get(id);
        this.assertExists(booking);
        await this.authorizationService.authorize(BookingPolicy, "cancel", user, booking);

        if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.CONFIRMED)
            throw new BadRequestException("Only a pending or confirmed booking can be marked as cancelled");

        const twoHoursLater = new Date(Date.now() + 2 * 60 * 60 * 1000);

        if (booking.startsAt <= twoHoursLater) {
            throw new BadRequestException("You can only cancel at least 2 hours in advance");
        }

        const updated = await this.bookingRepository.updateManyByIdAndStatusIn(
            id,
            [BookingStatus.PENDING, BookingStatus.CONFIRMED],
            {
                status: BookingStatus.CANCELLED,
            },
        );
        if (updated === 0) throw new ConflictException("Booking already cancelled");
    }

    async confirm(id: string): Promise<void> {
        const booking = await this.bookingRepository.get(id, { select: { status: true } });
        this.assertExists(booking);

        if (booking.status !== BookingStatus.PENDING)
            throw new BadRequestException("Only a pending booking can be marked as confirmed");

        const updated = await this.bookingRepository.updateManyByIdAndStatusIn(id, [BookingStatus.PENDING], {
            status: BookingStatus.CONFIRMED,
        });
        if (updated === 0) throw new ConflictException("Booking already confirmed");
    }
}
