import { PasskeyDescriptor } from "@nestjs/authentication";

export class PasskeyDescriptorDto implements PasskeyDescriptor {
    type: "public-key";
    id: string;
    transports?: string[];
}
