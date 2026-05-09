import { Migration } from "@mikro-orm/migrations"

export class Migration20260401000003 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "commission" (
        "id" text not null,
        "vendor_id" text not null,
        "order_id" text not null,
        "product_id" text not null,
        "product_title" text not null,
        "item_total" numeric not null default 0,
        "commission_rate" numeric not null default 0,
        "commission_amount" numeric not null default 0,
        "currency_code" text not null,
        "status" text not null default 'pending',
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "commission_pkey" primary key ("id")
      );
    `)
    this.addSql(`create index on "commission" ("vendor_id");`)
    this.addSql(`create index on "commission" ("order_id");`)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "commission";`)
  }
}
