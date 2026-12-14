import { ApiProperty } from "@nestjs/swagger";

export class PublicSessionDto {
    id: string;
    createdAt: Date;
    lastActiveAt: Date;
    @ApiProperty({ type: "string", nullable: true })
    userAgent: unknown;
    current: boolean;
}
