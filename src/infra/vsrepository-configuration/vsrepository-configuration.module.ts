import { Module } from "@nestjs/common";
import { VSRepositoryConfigurationFactory } from "./vsrepository-configuration.factory.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";

@Module({
    imports: [VSRepositoryModule.forRootAsync({ useClass: VSRepositoryConfigurationFactory })],
})
export class VSRepositoryConfigurationModule {}
