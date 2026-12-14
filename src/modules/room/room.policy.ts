import { Policy } from "@nestjs/authorization";
import { User } from "../user/entities/user.entity.js";
import { GenericPolicy } from "../../common/policies/generic.policy.js";

@Policy()
export class RoomPolicy extends GenericPolicy {
    write(_user: User | null) {
        return false;
    }
}
