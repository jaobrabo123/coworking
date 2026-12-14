import { Migration } from "@mikro-orm/migrations";

export class Migration20261204200630 extends Migration {
    override name = "Migration20261204200630";

    override up(): void | Promise<void> {
        this.addSql(
            `create table "oidc_login" ("state" varchar(255) not null, "provider" varchar(255) not null, "code_verifier" varchar(255) not null, "nonce" text null, "redirect_to" text null, "link_user_id" text null, "link_session_id" text null, "created_at" timestamptz not null, "expires_at" timestamptz not null, primary key ("state"));`,
        );
        this.addSql(`create index "oidc_login_expires_at_index" on "oidc_login" ("expires_at");`);

        this.addSql(`create index "app_session_expires_at_index" on "app_session" ("expires_at");`);
        this.addSql(`create index "app_session_user_id_index" on "app_session" ("user_id");`);

        this.addSql(`create index "refresh_token_family_expires_at_index" on "refresh_token" ("family_expires_at");`);
        this.addSql(`create index "refresh_token_user_id_index" on "refresh_token" ("user_id");`);
        this.addSql(`create index "refresh_token_family_id_index" on "refresh_token" ("family_id");`);
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "oidc_login" cascade;`);

        this.addSql(`drop index "app_session_expires_at_index";`);
        this.addSql(`drop index "app_session_user_id_index";`);

        this.addSql(`drop index "refresh_token_family_expires_at_index";`);
        this.addSql(`drop index "refresh_token_user_id_index";`);
        this.addSql(`drop index "refresh_token_family_id_index";`);
    }
}
