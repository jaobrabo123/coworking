import { Ref, Reference } from "@mikro-orm/core";

export function toEntity<T>(entity: T | Ref<T>): T {
    return Reference.isReference(entity) ? entity.unwrap() : (entity as T);
}
