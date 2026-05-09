import { Migration } from "@mikro-orm/migrations"

export class Migration20260401000002 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "vendor_item" (
        "id" text not null,
        "vendor_id" text not null,
        "product_id" text not null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "vendor_item_pkey" primary key ("id"),
        constraint "vendor_item_unique" unique ("vendor_id", "product_id")
      );
    `)
    this.addSql(`create index on "vendor_item" ("vendor_id");`)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "vendor_item";`)
  }
}
