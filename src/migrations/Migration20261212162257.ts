import { Migration } from "@mikro-orm/migrations";

export class Migration20261212162257 extends Migration {
    override name = "Migration20261212162257";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "mfa_authenticator" ("user_id" varchar(255) not null, "secret" varchar(255) not null, "confirmed" boolean not null, "pending_secret" text null, "last_used_step" int null, primary key ("user_id"));`,
        );

        this.addSql(
            `create table "mfa_failure" ("id" uuid not null default gen_random_uuid(), "user_id" varchar(255) not null, "failed_at" timestamptz not null, primary key ("id"));`,
        );
        this.addSql(`create index "mfa_failure_failed_at_index" on "mfa_failure" ("failed_at");`);
        this.addSql(`create index "mfa_failure_user_id_failed_at_index" on "mfa_failure" ("user_id", "failed_at");`);

        this.addSql(
            `create table "mfa_recovery_code" ("id" uuid not null default gen_random_uuid(), "user_id" varchar(255) not null, "code_hash" varchar(255) not null, primary key ("id"));`,
        );
        this.addSql(
            `alter table "mfa_recovery_code" add constraint "mfa_recovery_code_user_id_code_hash_unique" unique ("user_id", "code_hash");`,
        );

        this.addSql(
            `create table "passkey" ("id" varchar(255) not null, "user_id" varchar(255) not null, "user_handle" varchar(255) not null, "public_key" varchar(255) not null, "algorithm" text not null, "counter" bigint not null, "transports" text[] not null, "created_at" timestamptz not null, "last_used_at" timestamptz null, primary key ("id"));`,
        );
        this.addSql(`create index "passkey_user_id_index" on "passkey" ("user_id");`);

        this.addSql(
            `create table "passkey_challenge" ("id" varchar(255) not null, "type" text not null, "user_id" text null, "user_handle" text null, "created_at" timestamptz not null, "expires_at" timestamptz not null, primary key ("id"));`,
        );
        this.addSql(`create index "passkey_challenge_expires_at_index" on "passkey_challenge" ("expires_at");`);

        this.addSql(
            `alter table "passkey" add constraint "passkey_algorithm_check" check ("algorithm" in ('ES256', 'RS256', 'EdDSA'));`,
        );

        this.addSql(
            `alter table "passkey_challenge" add constraint "passkey_challenge_type_check" check ("type" in ('registration', 'authentication'));`,
        );
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "mfa_authenticator" cascade;`);
        this.addSql(`drop table if exists "mfa_failure" cascade;`);
        this.addSql(`drop table if exists "mfa_recovery_code" cascade;`);
        this.addSql(`drop table if exists "passkey" cascade;`);
        this.addSql(`drop table if exists "passkey_challenge" cascade;`);
    }
}
