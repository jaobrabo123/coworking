import { Module } from "@nestjs/common";
import { UserService } from "./user.service.js";
import { UserController } from "./user.controller.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { User } from "./entities/user.entity.js";
import { UserMapper } from "./mappers/user.mapper.js";
import { UserRepository } from "./user.repository.js";

@Module({
    imports: [VSRepositoryModule.forFeature<MikroOrmAdapter<User>>({ config: { entity: User } })],
    controllers: [UserController],
    providers: [UserService, UserRepository, UserMapper],
    exports: [UserRepository, UserMapper],
})
export class UserModule {}
