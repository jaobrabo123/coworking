import { TokenPair } from "@nestjs/authentication";

// Só pra deixar o Swagger organizado
export class TokenPairDto implements TokenPair {
    refreshToken: string;
    accessToken: string;
    expiresIn: number;
}
