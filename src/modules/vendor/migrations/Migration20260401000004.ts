import { Migration } from "@mikro-orm/migrations"

export class Migration20260401000004 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      alter table "vendor" add column if not exists "password_hash" text null;
    `)
  }

  async down(): Promise<void> {
    this.addSql(`alter table "vendor" drop column if exists "password_hash";`)
  }
}
