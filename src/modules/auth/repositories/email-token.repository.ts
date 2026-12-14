import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { EmailToken } from "../entities/email-token.entity.js";
import { MyOrmTypes } from "../../../common/types/my-orm-types.type.js";
import { DynamicMethod, MethodOptions } from "vsrepo";
import { EmailTokenPurpose } from "@nestjs/authentication";

type EmailTokenOptions = MethodOptions<EmailToken, MyOrmTypes>;

@Injectable()
export class EmailTokenRepository extends VSRepositoryBase<EmailToken, string, MyOrmTypes>({
    entityName: EmailToken.name,
}) {
    @DynamicMethod()
    deleteManyReturningByIdAndPurpose: (
        id: string,
        purpose: EmailTokenPurpose,
        options?: EmailTokenOptions,
    ) => Promise<EmailToken[]>;

    @DynamicMethod()
    deleteManyByUserIdAndPurpose: (
        userId: string,
        purpose: EmailTokenPurpose,
        options?: EmailTokenOptions,
    ) => Promise<number>;

    @DynamicMethod()
    deleteManyByExpiresAtLte: (expiresAt: Date, options?: EmailTokenOptions) => Promise<number>;
}
