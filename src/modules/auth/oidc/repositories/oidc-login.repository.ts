import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { DynamicMethod, MethodOptions } from "vsrepo";
import { OidcLogin } from "../entities/oidc-login.entity.js";
import { MyOrmTypes } from "../../../../common/types/my-orm-types.type.js";

type OidcLoginOptions = MethodOptions<OidcLogin, MyOrmTypes>;

@Injectable()
export class OidcLoginRepository extends VSRepositoryBase<OidcLogin, string, MyOrmTypes>({
    entityName: OidcLogin.name,
}) {
    @DynamicMethod()
    deleteManyReturningByState: (state: string, options?: OidcLoginOptions) => Promise<OidcLogin[]>;

    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: OidcLoginOptions) => Promise<number>;
}
