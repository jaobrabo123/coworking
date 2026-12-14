import { Migration } from "@mikro-orm/migrations";

export class Migration20261210025416 extends Migration {
    override name = "Migration20261210025416";

    override up(): void | Promise<void> {
        this.addSql(`alter table "room" drop constraint "room_normalized_name_unique";`);
        this.addSql(
            `create unique index "room_normalized_name_unique" on "room" ("normalized_name") where "deleted_at" is null;`,
        );
    }

    override down(): void | Promise<void> {
        this.addSql(`drop index "room_normalized_name_unique";`);
        this.addSql(`alter table "room" add constraint "room_normalized_name_unique" unique ("normalized_name");`);
    }
}
