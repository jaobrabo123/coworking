import { Role } from "../../../common/enums/role.enum.js";

export class PublicUserDto {
    id: string;
    name: string;
    email: string;
    role: Role;
    emailVerified: boolean;
}
