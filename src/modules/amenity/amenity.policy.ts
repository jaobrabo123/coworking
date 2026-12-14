import { Policy } from "@nestjs/authorization";
import { GenericPolicy } from "../../common/policies/generic.policy.js";
import { User } from "../user/entities/user.entity.js";

@Policy()
export class AmenityPolicy extends GenericPolicy {
    manage(_user: User | null) {
        return false;
    }
}
