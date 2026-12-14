import { EntityManager } from "@mikro-orm/postgresql";
import { Injectable } from "@nestjs/common";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { MaybePromise, PartialVSRepositoryModuleOptions, VSRepositoryOptionsFactory } from "@vsrepo/nestjs";
import { VSLogLevel } from "vsrepo";

@Injectable()
export class VSRepositoryConfigurationFactory implements VSRepositoryOptionsFactory<typeof MikroOrmAdapter> {
    constructor(private readonly em: EntityManager) {}

    createVSRepositoryOptions(): MaybePromise<PartialVSRepositoryModuleOptions<typeof MikroOrmAdapter>> {
        return {
            adapter: MikroOrmAdapter,
            dbClient: this.em,
            logLevel: VSLogLevel.WARN,
            softDeleteField: "deletedAt",
            lazyDynamicMethods: true,
            adapterConfig: { escapeLikeWildcards: true, logLevel: VSLogLevel.WARN },
        };
    }
}
