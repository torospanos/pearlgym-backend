import { Migration } from "@mikro-orm/migrations"

export class Migration20260509000001 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "brand" (
        "id" text not null,
        "name" text not null,
        "handle" text not null,
        "email" text not null,
        "phone" text null,
        "description" text null,
        "logo_url" text null,
        "website" text null,
        "status" text not null default 'pending',
        "password_hash" text null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "brand_pkey" primary key ("id"),
        constraint "brand_handle_unique" unique ("handle")
      );
    `)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "brand";`)
  }
}
