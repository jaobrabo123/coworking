import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateAmenityDto } from "./dto/create-amenity.dto.js";
import { UpdateAmenityDto } from "./dto/update-amenity.dto.js";
import { AmenityRepository } from "./amenity.repository.js";
import { normalizeString } from "../../common/utils/format.utils.js";
import { AmenityMapper } from "./mappers/amenity.mapper.js";
import { PublicAmenityDto } from "./dto/public-amenity.dto.js";
import { EntityManager } from "@mikro-orm/postgresql";
import { SearchAmenityQueryDto } from "./dto/search-amenity-query.dto.js";
import { AmenityQueryResultDto } from "./dto/amenity-query-result.dto.js";
import { VSRepoWhere } from "vsrepo";
import { Amenity } from "./entities/amenity.entity.js";

@Injectable()
export class AmenityService {
    constructor(
        private readonly amenityRepository: AmenityRepository,
        private readonly amenityMapper: AmenityMapper,
        private readonly em: EntityManager,
    ) {}

    private assertExists<T>(amenity: T): asserts amenity is NonNullable<T> {
        if (!amenity) throw new NotFoundException("Amenity not found");
    }

    private async assertNormalizedNameIsAvailable(normalizedName: string): Promise<void> {
        if (await this.amenityRepository.existsByNormalizedName(normalizedName)) {
            throw new ConflictException("There is already an amenity with this name");
        }
    }

    async create({ name }: CreateAmenityDto): Promise<PublicAmenityDto> {
        const normalizedName = normalizeString(name);
        await this.assertNormalizedNameIsAvailable(normalizedName);

        const created = await this.amenityRepository.save({ name, normalizedName });

        return this.amenityMapper.toPublicAmenityDto(created);
    }

    async findAll({ limit, cursor, name }: SearchAmenityQueryDto): Promise<AmenityQueryResultDto> {
        const where: VSRepoWhere<Amenity> = {};

        if (name) where.normalizedName = { contains: normalizeString(name), ignoreCase: true };

        const { hasNextPage, endCursor, items, totalCount } = await this.amenityRepository
            .createQueryBuilder()
            .where(where)
            .limit(limit)
            .orderBy([{ createdAt: "desc" }, { id: "asc" }])
            .after(cursor)
            .getCursorResult({ count: true });

        return {
            data: items.map(r => this.amenityMapper.toPublicAmenityDto(r)),
            nextCursor: endCursor,
            hasNextPage,
            totalCount,
        };
    }

    async update(id: string, { name }: UpdateAmenityDto): Promise<PublicAmenityDto> {
        const amenity = await this.amenityRepository.get(id);
        this.assertExists(amenity);

        const map = () => this.amenityMapper.toPublicAmenityDto(amenity);

        if (!name) return map();

        const normalizedName = normalizeString(name);

        if (normalizedName !== amenity.normalizedName) await this.assertNormalizedNameIsAvailable(normalizedName);

        amenity.name = name;
        amenity.normalizedName = normalizedName;

        await this.em.flush();

        return map();
    }

    async remove(id: string): Promise<void> {
        const amenity = await this.amenityRepository.get(id);
        this.assertExists(amenity);

        this.em.remove(amenity);

        await this.em.flush();
    }
}
