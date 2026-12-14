import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { PasskeyChallenge } from "../entities/passkey-challenge.entity.js";
import { DynamicMethod, MethodOptions } from "vsrepo";

type PasskeyChallengeOptions = MethodOptions<PasskeyChallenge, MyOrmTypes>;

@Injectable()
export class PasskeyChallengeRepository extends VSRepositoryBase<PasskeyChallenge, string, MyOrmTypes>({
    entityName: PasskeyChallenge.name,
}) {
    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: PasskeyChallengeOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyReturningById: (id: string, options?: PasskeyChallengeOptions) => Promise<PasskeyChallenge[]>;
}
