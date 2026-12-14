import { PasskeyRecord } from "@nestjs/authentication";
import { Injectable } from "@nestjs/common";
import { PublicPasskeyDto } from "../dto/public-passkey.dto.js";

@Injectable()
export class PasskeyMapper {
    toPublicPasskeyDto({ id, createdAt, lastUsedAt }: PasskeyRecord): PublicPasskeyDto {
        return { id, createdAt, lastUsedAt: lastUsedAt ?? null };
    }
}
