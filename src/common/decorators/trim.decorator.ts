import { Transform, TransformOptions } from "class-transformer";

export function Trim(each?: boolean, options?: TransformOptions) {
    return Transform(
        ({ value }) =>
            each
                ? Array.isArray(value)
                    ? value.map(val => (typeof val === "string" ? val.trim() : val))
                    : value
                : typeof value === "string"
                  ? value.trim()
                  : value,
        options,
    );
}
