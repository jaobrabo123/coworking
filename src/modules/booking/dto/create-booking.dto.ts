import { Type } from "class-transformer";
import { IsDate, IsUUID, Validate } from "class-validator";
import { IsHalfHourConstraint } from "../../../common/decorators/is-half-hour-constraint.decorator.js";

export class CreateBookingDto {
    @IsUUID(4)
    roomId: string;

    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    startsAt: Date;

    @Type(() => Date)
    @IsDate()
    @Validate(IsHalfHourConstraint)
    endsAt: Date;
}
