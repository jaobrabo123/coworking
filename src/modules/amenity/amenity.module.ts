import { Module } from "@nestjs/common";
import { AmenityService } from "./amenity.service.js";
import { AmenityController } from "./amenity.controller.js";
import { AmenityMapper } from "./mappers/amenity.mapper.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { Amenity } from "./entities/amenity.entity.js";
import { AmenityRepository } from "./amenity.repository.js";
import { AmenityPolicy } from "./amenity.policy.js";

@Module({
    imports: [VSRepositoryModule.forFeature<MikroOrmAdapter<Amenity>>({ config: { entity: Amenity } })],
    controllers: [AmenityController],
    providers: [AmenityService, AmenityMapper, AmenityRepository, AmenityPolicy],
    exports: [AmenityMapper, AmenityRepository],
})
export class AmenityModule {}
