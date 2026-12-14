import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Handoff } from "../entities/handoff.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions } from "vsrepo";

type HandoffOptions = MethodOptions<Handoff, MyOrmTypes>;

@Injectable()
export class HandoffRepository extends VSRepositoryBase<Handoff, string, MyOrmTypes>({ entityName: Handoff.name }) {
    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: HandoffOptions) => Promise<number>;

    @DynamicMethod()
    deleteManyReturningById: (id: string, options?: HandoffOptions) => Promise<Handoff[]>;
}
