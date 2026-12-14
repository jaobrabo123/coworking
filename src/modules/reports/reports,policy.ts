import { Policy } from "@nestjs/authorization";
import { GenericPolicy } from "../../common/policies/generic.policy.js";
import { User } from "../user/entities/user.entity.js";

@Policy()
export class ReportsPolicy extends GenericPolicy {
    getOccupancy(_user: User | null) {
        return false;
    }
}
