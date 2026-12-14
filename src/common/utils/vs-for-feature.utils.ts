import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { VSRepositoryModule, VSRepositoryModuleFeatureOptions } from "@vsrepo/nestjs";

export function vsForFeature<T>(options: VSRepositoryModuleFeatureOptions<MikroOrmAdapter<T>>) {
    return VSRepositoryModule.forFeature(options);
}
