import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { DeepPartial, DynamicMethod, MethodOptions, VSLogLevel } from "vsrepo";
import { RefreshToken } from "../entities/refresh-token.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";

type RefreshTokenOptions = MethodOptions<RefreshToken, MyOrmTypes>;

@Injectable()
export class RefreshTokenRepository extends VSRepositoryBase<RefreshToken, string, MyOrmTypes>({
    entityName: RefreshToken.name,
    logLevel: VSLogLevel.WARN,
}) {
    @DynamicMethod()
    deleteManyByIdIn: (ids: string[], options?: RefreshTokenOptions) => Promise<number>;

    @DynamicMethod()
    updateManyByIdAndUsedAtIsNull: (
        id: string,
        data: DeepPartial<RefreshToken>,
        options?: RefreshTokenOptions,
    ) => Promise<number>;

    @DynamicMethod()
    updateManyByIdIn: (
        ids: string[],
        data: DeepPartial<RefreshToken>,
        options?: RefreshTokenOptions,
    ) => Promise<number>;

    @DynamicMethod()
    existsByFamilyIdAndRevokedIsTrue: (familyId: string, options?: RefreshTokenOptions) => Promise<boolean>;

    @DynamicMethod()
    findByFamilyExpiresAtLteOrderById: (
        familyExpiresAt: Date,
        options?: RefreshTokenOptions,
    ) => Promise<RefreshToken[]>;
}
