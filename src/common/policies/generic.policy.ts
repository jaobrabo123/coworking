import { PolicyBefore } from "@nestjs/authorization";
import { User } from "../../modules/user/entities/user.entity.js";
import { Role } from "../enums/role.enum.js";

export class GenericPolicy implements PolicyBefore<User> {
    protected isAdmin(user: User | null) {
        return user?.role === Role.ADMIN;
    }

    before(user: User | null) {
        if (this.isAdmin(user)) return true;
    }
}
