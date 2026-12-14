import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Passkey } from "../entities/passkey.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions, VSLogLevel } from "vsrepo";

type PasskeyOptions = MethodOptions<Passkey, MyOrmTypes>;

@Injectable()
export class PasskeyRepository extends VSRepositoryBase<Passkey, string, MyOrmTypes>({
    entityName: Passkey.name,
    logLevel: VSLogLevel.WARN,
}) {
    @DynamicMethod()
    findByUserIdOrderByCreatedAt: (userId: string, options?: PasskeyOptions) => Promise<Passkey[]>;

    @DynamicMethod()
    deleteManyByIdAndUserId: (id: string, userId: string, options?: PasskeyOptions) => Promise<number>;
}
