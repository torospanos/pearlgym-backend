import { Migration } from "@mikro-orm/migrations"

export class Migration20260401000001 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "vendor" (
        "id" text not null,
        "name" text not null,
        "handle" text not null,
        "email" text not null,
        "phone" text null,
        "description" text null,
        "logo_url" text null,
        "commission_rate" numeric not null default 0,
        "status" text not null default 'pending',
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "vendor_pkey" primary key ("id"),
        constraint "vendor_handle_unique" unique ("handle")
      );
    `)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "vendor";`)
  }
}
