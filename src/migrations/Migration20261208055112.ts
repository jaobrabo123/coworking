import { Migration } from "@mikro-orm/migrations";

export class Migration20261208055112 extends Migration {
    override name = "Migration20261208055112";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "email_token" ("id" varchar(255) not null, "purpose" text not null, "user_id" varchar(255) not null, "email" varchar(255) not null, "fingerprint" text null, "created_at" timestamptz not null, "expires_at" timestamptz not null, primary key ("id"));`,
        );
        this.addSql(`create index "email_token_expires_at_index" on "email_token" ("expires_at");`);
        this.addSql(`create index "email_token_purpose_index" on "email_token" ("purpose");`);

        this.addSql(`alter table "amenity_rooms" drop constraint "amenity_rooms_pkey";`);
        this.addSql(`alter table "amenity_rooms" add primary key ("room_id", "amenity_id");`);

        this.addSql(
            `alter table "email_token" add constraint "email_token_purpose_check" check ("purpose" in ('password-reset', 'email-verification'));`,
        );
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "email_token" cascade;`);

        this.addSql(`alter table "amenity_rooms" drop constraint "amenity_rooms_pkey";`);
        this.addSql(`alter table "amenity_rooms" add primary key ("amenity_id", "room_id");`);
    }
}
