import { Entity, ManyToMany, Property } from "@mikro-orm/decorators/legacy";
import { GenericEntity } from "../../../common/entities/generic.entity.js";
import { Room } from "../../room/entities/room.entity.js";
import { Collection } from "@mikro-orm/core";

@Entity()
export class Amenity extends GenericEntity {
    @Property({ length: 150 })
    name: string;

    @Property({ length: 150, unique: true })
    normalizedName: string;

    @ManyToMany(() => Room, "amenities")
    rooms = new Collection<Room>(this);
}
