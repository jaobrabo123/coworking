import { Injectable } from "@nestjs/common";
import { PublicSessionDto } from "../dto/public-session.dto.js";
import { SessionRecord } from "@nestjs/authentication";

@Injectable()
export class SessionMapper {
    toPublicSessionDto({ id, createdAt, lastActiveAt, metadata }: SessionRecord, currentId: string): PublicSessionDto {
        return {
            id,
            createdAt,
            lastActiveAt,
            userAgent: metadata?.userAgent ?? null,
            current: id === currentId,
        };
    }
}
