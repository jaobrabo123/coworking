import { Transform, TransformOptions } from "class-transformer";

export function TrimEach(options?: TransformOptions) {
    return Transform(
        ({ value }) => (Array.isArray(value) ? value.map(val => (typeof val === "string" ? val.trim() : val)) : value),
        options,
    );
}
