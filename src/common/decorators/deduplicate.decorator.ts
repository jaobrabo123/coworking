import { Transform, TransformOptions } from "class-transformer";

export function Deduplicate(options?: TransformOptions) {
    return Transform(({ value }) => (Array.isArray(value) ? [...new Set(value)] : value), options);
}
