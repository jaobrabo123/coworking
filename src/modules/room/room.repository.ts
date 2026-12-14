import { Injectable } from "@nestjs/common";
import { VSRepositoryBase } from "@vsrepo/nestjs";
import { Room } from "./entities/room.entity.js";
import { MyOrmTypes } from "../../common/types/my-orm-types.type.js";
import { DynamicMethod, EnableSoftDelete, MethodOptions } from "vsrepo";

type RoomOptions = MethodOptions<Room, MyOrmTypes>;

@Injectable()
@EnableSoftDelete()
export class RoomRepository extends VSRepositoryBase<Room, string, MyOrmTypes>() {
    @DynamicMethod()
    existsByNormalizedName: (normalizedName: string, options?: RoomOptions) => Promise<boolean>;

    @DynamicMethod()
    findOneByIdAndActiveIsTrue: (id: string, options?: RoomOptions) => Promise<Room | null>;
}
