import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MfaAuthenticator } from "../entities/mfa-authenticator.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { DeepPartial, DynamicMethod, MethodOptions, VSLogLevel } from "vsrepo";

type MfaAuthenticatorOptions = MethodOptions<MfaAuthenticator, MyOrmTypes>;

@Injectable()
export class MfaAuthenticatorRepository extends VSRepositoryBase<MfaAuthenticator, string, MyOrmTypes>({
    entityName: MfaAuthenticator.name,
    logLevel: VSLogLevel.WARN,
}) {
    @DynamicMethod()
    deleteManyByUserId: (userId: string, options?: MfaAuthenticatorOptions) => Promise<number>;

    @DynamicMethod()
    updateManyByLastUsedStepIsNullOrLastUsedStepLtANDUserIdIs: (
        lastUsedStep: number,
        userId: string,
        data: DeepPartial<MfaAuthenticator>,
        options?: MfaAuthenticatorOptions,
    ) => Promise<number>;
}
