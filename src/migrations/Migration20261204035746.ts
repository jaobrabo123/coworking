import { Migration } from "@mikro-orm/migrations";

export class Migration20261204035746 extends Migration {
    override name = "Migration20261204035746";

    override up(): void | Promise<void> {
        this.addSql(`alter table "user" add "email_verified" boolean not null default false;`);
        this.addSql(`alter table "user" alter column "password_hash" drop not null;`);
    }

    override down(): void | Promise<void> {
        this.addSql(`alter table "user" drop column "email_verified";`);
        this.addSql(`alter table "user" alter column "password_hash" set not null;`);
    }
}
