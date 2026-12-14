import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Amenity } from "./entities/amenity.entity.js";
import { MyOrmTypes } from "../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions } from "vsrepo";
import { normalizeString } from "../../common/utils/format.utils.js";

type AmenitiesOptions = MethodOptions<Amenity, MyOrmTypes>;

@Injectable()
export class AmenityRepository extends VSRepositoryBase<Amenity, string, MyOrmTypes>() {
    @DynamicMethod()
    findByNormalizedNameIn: (normalizedNames: string[], options?: AmenitiesOptions) => Promise<Amenity[]>;

    @DynamicMethod()
    existsByNormalizedName: (normalizedName: string, options?: AmenitiesOptions) => Promise<boolean>;

    async persistManyByNames(names: string[]): Promise<Amenity[]> {
        const normalizedAmenitiesSet = new Set<string>();
        const amenitiesPayload: { name: string; normalizedName: string }[] = [];

        for (const amenity of names) {
            const normalized = normalizeString(amenity);

            if (!normalizedAmenitiesSet.has(normalized)) {
                normalizedAmenitiesSet.add(normalized);
                amenitiesPayload.push({ name: amenity, normalizedName: normalized });
            }
        }

        let amenities: Amenity[] = [];

        if (amenitiesPayload.length) {
            await this.createMany(amenitiesPayload, { ignoreConflicts: true });
            amenities = await this.findByNormalizedNameIn([...normalizedAmenitiesSet]);
        }

        return amenities;
    }
}
