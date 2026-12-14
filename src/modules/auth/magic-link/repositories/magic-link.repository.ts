import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { MagicLink } from "../entities/magic-link.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions } from "vsrepo";

type MagicLinkOptions = MethodOptions<MagicLink, MyOrmTypes>;

@Injectable()
export class MagicLinkRepository extends VSRepositoryBase<MagicLink, string, MyOrmTypes>({
    entityName: MagicLink.name,
}) {
    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: MagicLinkOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyReturningById: (id: string, options?: MagicLinkOptions) => Promise<MagicLink[]>;
}
