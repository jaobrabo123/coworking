import { Migration } from "@mikro-orm/migrations";

export class Migration20261213193600 extends Migration {
    override name = "Migration20261213193600";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "handoff" ("id" varchar(255) not null, "user_id" varchar(255) not null, "code_challenge" varchar(255) not null, "method" text null, "created_at" timestamptz not null, "expires_at" timestamptz not null, primary key ("id"));`,
        );
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "handoff" cascade;`);
    }
}
