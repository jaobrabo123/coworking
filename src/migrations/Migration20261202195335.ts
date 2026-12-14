import { Migration } from "@mikro-orm/migrations";

export class Migration20261202195335 extends Migration {
    override name = "Migration20261202195335";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "amenity" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "name" varchar(150) not null, "normalized_name" varchar(150) not null, primary key ("id"));`,
        );
        this.addSql(
            `alter table "amenity" add constraint "amenity_normalized_name_unique" unique ("normalized_name");`,
        );

        this.addSql(
            `create table "app_session" ("id" varchar(255) not null, "created_at" timestamptz not null, "expires_at" timestamptz not null, "last_active_at" timestamptz not null, "mfa" text null, "metadata" jsonb null, "user_id" varchar(255) not null, primary key ("id"));`,
        );
        this.addSql(
            `alter table "app_session" add constraint "app_session_mfa_check" check ("mfa" in ('pending', 'verified'));`,
        );

        this.addSql(
            `create table "refresh_token" ("id" varchar(255) not null, "family_id" varchar(255) not null, "created_at" timestamptz not null, "expires_at" timestamptz not null, "family_expires_at" timestamptz not null, "used_at" timestamptz null, "revoked" boolean not null default false, "claims" jsonb null, "user_id" varchar(255) not null, primary key ("id"));`,
        );

        this.addSql(
            `create table "room" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "name" varchar(150) not null, "normalized_name" varchar(150) not null, "capacity" smallint not null, "hourly_price_cents" int not null, "active" boolean not null default true, "deleted_at" timestamptz null, primary key ("id"));`,
        );
        this.addSql(`alter table "room" add constraint "room_normalized_name_unique" unique ("normalized_name");`);

        this.addSql(
            `create table "amenity_rooms" ("amenity_id" uuid not null, "room_id" uuid not null, primary key ("amenity_id", "room_id"));`,
        );

        this.addSql(
            `create table "user" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "name" varchar(150) not null, "normalized_name" varchar(150) not null, "email" varchar(255) not null, "password_hash" varchar(255) not null, "role" text not null default 'MEMBER', primary key ("id"));`,
        );
        this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);
        this.addSql(`alter table "user" add constraint "user_role_check" check ("role" in ('ADMIN', 'MEMBER'));`);

        this.addSql(
            `create table "booking" ("id" uuid not null default gen_random_uuid(), "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "starts_at" timestamptz not null, "ends_at" timestamptz not null, "status" text not null default 'PENDING', "total_cents" int not null, "user_id" uuid not null, "room_id" uuid not null, primary key ("id"));`,
        );
        this.addSql(
            `alter table "booking" add constraint "booking_status_check" check ("status" in ('PENDING', 'CONFIRMED', 'CANCELLED'));`,
        );

        this.addSql(
            `alter table "amenity_rooms" add constraint "amenity_rooms_amenity_id_foreign" foreign key ("amenity_id") references "amenity" ("id") on update cascade on delete cascade;`,
        );
        this.addSql(
            `alter table "amenity_rooms" add constraint "amenity_rooms_room_id_foreign" foreign key ("room_id") references "room" ("id") on update cascade on delete cascade;`,
        );

        this.addSql(
            `alter table "booking" add constraint "booking_user_id_foreign" foreign key ("user_id") references "user" ("id");`,
        );
        this.addSql(
            `alter table "booking" add constraint "booking_room_id_foreign" foreign key ("room_id") references "room" ("id");`,
        );
    }
}
