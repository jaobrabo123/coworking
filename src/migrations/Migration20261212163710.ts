import { Migration } from "@mikro-orm/migrations";

export class Migration20261212163710 extends Migration {
    override name = "Migration20261212163710";

    override up(): void | Promise<void> {
        this.addSql(`alter table "passkey" alter column "transports" drop not null;`);
    }

    override down(): void | Promise<void> {
        this.addSql(`alter table "passkey" alter column "transports" set not null;`);
    }
}
