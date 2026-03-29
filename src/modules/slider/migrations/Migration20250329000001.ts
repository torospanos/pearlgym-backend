import { Migration } from "@mikro-orm/migrations"

export class Migration20250329000001 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "slide" (
        "id" text not null,
        "title" text not null,
        "subtitle" text null,
        "cta_text" text null,
        "cta_href" text null,
        "bg_from" text null,
        "bg_to" text null,
        "sort_order" integer not null default 0,
        "is_active" boolean not null default true,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "slide_pkey" primary key ("id")
      );
    `)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "slide";`)
  }
}
