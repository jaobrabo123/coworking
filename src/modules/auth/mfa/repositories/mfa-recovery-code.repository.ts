import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { MfaRecoveryCode } from "../entities/mfa-recovery-code.entity.js";
import { DynamicMethod, MethodOptions } from "vsrepo";

type MfaRecoveryCoderOptions = MethodOptions<MfaRecoveryCode, MyOrmTypes>;

@Injectable()
export class MfaRecoveryCodeRepository extends VSRepositoryBase<MfaRecoveryCode, string, MyOrmTypes>({
    entityName: MfaRecoveryCode.name,
}) {
    @DynamicMethod()
    deleteManyByUserId: (userId: string, options?: MfaRecoveryCoderOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyByUserIdAndCodeHash: (
        userId: string,
        codeHash: string,
        options?: MfaRecoveryCoderOptions,
    ) => Promise<number>;

    @DynamicMethod()
    countByUserId: (userId: string, options?: MfaRecoveryCoderOptions) => Promise<number>;
}
