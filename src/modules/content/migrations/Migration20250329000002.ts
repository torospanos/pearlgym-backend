import { Migration } from "@mikro-orm/migrations"

export class Migration20250329000002 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "content_block" (
        "id" text not null,
        "type" text not null,
        "data" jsonb not null default '{}',
        "sort_order" integer not null default 0,
        "is_active" boolean not null default true,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "content_block_pkey" primary key ("id")
      );
      create index if not exists "content_block_type_index" on "content_block" ("type");
    `)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "content_block";`)
  }
}
