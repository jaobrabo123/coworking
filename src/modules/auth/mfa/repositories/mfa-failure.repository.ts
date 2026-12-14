import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { MfaFailure } from "../entities/mfa-failure.entity.js";
import { DynamicMethod, MethodOptions } from "vsrepo";

type MfaFailureOptions = MethodOptions<MfaFailure, MyOrmTypes>;

@Injectable()
export class MfaFailureRepository extends VSRepositoryBase<MfaFailure, string, MyOrmTypes>({
    entityName: MfaFailure.name,
}) {
    @DynamicMethod()
    countByUserIdAndFailedAtAfter: (userId: string, failedAt: Date, options?: MfaFailureOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyByUserId: (userId: string, options?: MfaFailureOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyByFailedAtLte: (failedAt: Date, options?: MfaFailureOptions) => Promise<number>;
}
