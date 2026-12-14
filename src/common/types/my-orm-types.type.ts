import { EntityManager } from "@mikro-orm/postgresql";
import { MikroOrmTypes } from "@vsrepo/mikro-orm-adapter";

export type MyOrmTypes = MikroOrmTypes<EntityManager>;
