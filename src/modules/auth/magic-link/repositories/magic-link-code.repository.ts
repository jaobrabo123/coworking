import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions } from "vsrepo";
import { MagicLinkCode } from "../entities/magic-link-code.entity.js";

type MagicLinkCodeOptions = MethodOptions<MagicLinkCode, MyOrmTypes>;

@Injectable()
export class MagicLinkCodeRepository extends VSRepositoryBase<MagicLinkCode, string, MyOrmTypes>({
    entityName: MagicLinkCode.name,
}) {
    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: MagicLinkCodeOptions) => Promise<number>;

    @DynamicMethod()
    countByEmail: (email: string, options?: MagicLinkCodeOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyById: (id: string, options?: MagicLinkCodeOptions) => Promise<number>;
}
