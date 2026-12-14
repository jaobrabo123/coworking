import { Transform, TransformOptions } from "class-transformer";

export function StringToArray(options?: TransformOptions) {
    return Transform(
        ({ value }) =>
            typeof value === "string"
                ? value
                      .split(",")
                      .map(item => item.trim())
                      .filter(Boolean)
                : value,
        options,
    );
}
