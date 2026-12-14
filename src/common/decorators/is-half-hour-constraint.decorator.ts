import { ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";

@ValidatorConstraint({ name: "IsHalfHour", async: false })
export class IsHalfHourConstraint implements ValidatorConstraintInterface {
    validate(value: Date): boolean {
        return (
            value instanceof Date &&
            !Number.isNaN(value.getTime()) &&
            value.getMinutes() % 30 === 0 &&
            value.getSeconds() === 0 &&
            value.getMilliseconds() === 0
        );
    }

    defaultMessage(): string {
        return "The time must be in 30-minute intervals.";
    }
}
