import { Migration } from "@mikro-orm/migrations"

export class Migration20250329000003 extends Migration {
  async up(): Promise<void> {
    this.addSql(`
      create table if not exists "subscriber" (
        "id" text not null,
        "email" text not null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        "deleted_at" timestamptz null,
        constraint "subscriber_pkey" primary key ("id"),
        constraint "subscriber_email_unique" unique ("email")
      );
    `)
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "subscriber";`)
  }
}
