import { MfaState } from "@nestjs/authentication";

export class MfaVerifyResultDto {
    mfa?: MfaState;
}
