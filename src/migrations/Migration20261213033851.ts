import { Migration } from "@mikro-orm/migrations";

export class Migration20261213033851 extends Migration {
    override name = "Migration20261213033851";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "magic_link" ("id" varchar(255) not null, "email" varchar(255) not null, "created_at" timestamptz not null, "expires_at" timestamptz not null, "redirect_to" text null, primary key ("id"));`,
        );
        this.addSql(`create index "magic_link_expires_at_index" on "magic_link" ("expires_at");`);

        this.addSql(
            `create table "magic_link_code" ("id" varchar(255) not null, "key" varchar(255) not null, "hash" varchar(255) not null, "link_id" varchar(255) not null, "email" varchar(255) not null, "attempts" int not null, "created_at" timestamptz not null, "expires_at" timestamptz not null, primary key ("id"));`,
        );
        this.addSql(`create index "magic_link_code_expires_at_index" on "magic_link_code" ("expires_at");`);
        this.addSql(`create index "magic_link_code_email_index" on "magic_link_code" ("email");`);
        this.addSql(`create index "magic_link_code_key_index" on "magic_link_code" ("key");`);
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "magic_link" cascade;`);
        this.addSql(`drop table if exists "magic_link_code" cascade;`);
    }
}
