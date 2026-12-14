import type { ExecutionContext } from "@nestjs/common";

export const params =
    (...names: string[]) =>
    (context: ExecutionContext) =>
        names.map(name => context.switchToHttp().getRequest().params[name] as string);
