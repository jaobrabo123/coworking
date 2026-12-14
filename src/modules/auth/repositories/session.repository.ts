import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { AppSession } from "../entities/app-session.entity.js";
import { MyOrmTypes } from "../../../common/types/my-orm-types.type.js";
import { DeepPartial, DynamicMethod, MethodOptions } from "vsrepo";

type AppSessionOptions = MethodOptions<AppSession, MyOrmTypes>;

@Injectable()
export class SessionRepository extends VSRepositoryBase<AppSession, string, MyOrmTypes>({
    entityName: AppSession.name,
}) {
    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: AppSessionOptions) => Promise<number>;

    @DynamicMethod()
    updateManyByIdAndLastActiveAtBefore: (
        id: string,
        lastActiveAt: Date,
        data: DeepPartial<AppSession>,
        options?: AppSessionOptions,
    ) => Promise<number>;

    @DynamicMethod()
    deleteManyById: (id: string, options?: AppSessionOptions) => Promise<number>;

    @DynamicMethod()
    findByUserId: (userId: string, options?: AppSessionOptions) => Promise<AppSession[]>;

    @DynamicMethod()
    deleteManyByUserId: (userId: string, options?: AppSessionOptions) => Promise<number>;
}
