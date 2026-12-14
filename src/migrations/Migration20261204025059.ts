import { Migration } from "@mikro-orm/migrations";

export class Migration20261204025059 extends Migration {
    override name = "Migration20261204025059";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "user_identity" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "provider" varchar(255) not null, "subject" varchar(255) not null, "user_id" uuid not null, primary key ("id"));`,
        );
        this.addSql(
            `alter table "user_identity" add constraint "user_identity_provider_subject_unique" unique ("provider", "subject");`,
        );

        this.addSql(
            `alter table "user_identity" add constraint "user_identity_user_id_foreign" foreign key ("user_id") references "user" ("id");`,
        );
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "user_identity" cascade;`);
    }
}
