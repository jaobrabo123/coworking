import { ParseUUIDPipe, ParseUUIDPipeOptions } from "@nestjs/common";

export class ParseUUIDv4Pipe extends ParseUUIDPipe {
    constructor(options?: Omit<ParseUUIDPipeOptions, "version">) {
        super({ ...options, version: "4" });
    }
}
