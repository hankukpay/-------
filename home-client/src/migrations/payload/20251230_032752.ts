import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_top_banners_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__top_banners_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__top_banners_v_published_locale" AS ENUM('en', 'ja', 'zh', 'ko');
  CREATE TABLE "cms"."top_banners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"order" numeric DEFAULT 0,
  	"link_open_in_new_tab" boolean DEFAULT false,
  	"style_background_color" varchar DEFAULT '#000000',
  	"style_text_color" varchar DEFAULT '#FFFFFF',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_top_banners_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."top_banners_locales" (
  	"enabled" boolean DEFAULT false,
  	"text" varchar,
  	"link_url" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_top_banners_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_link_open_in_new_tab" boolean DEFAULT false,
  	"version_style_background_color" varchar DEFAULT '#000000',
  	"version_style_text_color" varchar DEFAULT '#FFFFFF',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__top_banners_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "cms"."enum__top_banners_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "cms"."_top_banners_v_locales" (
  	"version_enabled" boolean DEFAULT false,
  	"version_text" varchar,
  	"version_link_url" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "top_banners_id" integer;
  ALTER TABLE "cms"."top_banners_locales" ADD CONSTRAINT "top_banners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."top_banners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_top_banners_v" ADD CONSTRAINT "_top_banners_v_parent_id_top_banners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."top_banners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_top_banners_v_locales" ADD CONSTRAINT "_top_banners_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_top_banners_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "top_banners_updated_at_idx" ON "cms"."top_banners" USING btree ("updated_at");
  CREATE INDEX "top_banners_created_at_idx" ON "cms"."top_banners" USING btree ("created_at");
  CREATE INDEX "top_banners__status_idx" ON "cms"."top_banners" USING btree ("_status");
  CREATE UNIQUE INDEX "top_banners_locales_locale_parent_id_unique" ON "cms"."top_banners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_top_banners_v_parent_idx" ON "cms"."_top_banners_v" USING btree ("parent_id");
  CREATE INDEX "_top_banners_v_version_version_updated_at_idx" ON "cms"."_top_banners_v" USING btree ("version_updated_at");
  CREATE INDEX "_top_banners_v_version_version_created_at_idx" ON "cms"."_top_banners_v" USING btree ("version_created_at");
  CREATE INDEX "_top_banners_v_version_version__status_idx" ON "cms"."_top_banners_v" USING btree ("version__status");
  CREATE INDEX "_top_banners_v_created_at_idx" ON "cms"."_top_banners_v" USING btree ("created_at");
  CREATE INDEX "_top_banners_v_updated_at_idx" ON "cms"."_top_banners_v" USING btree ("updated_at");
  CREATE INDEX "_top_banners_v_snapshot_idx" ON "cms"."_top_banners_v" USING btree ("snapshot");
  CREATE INDEX "_top_banners_v_published_locale_idx" ON "cms"."_top_banners_v" USING btree ("published_locale");
  CREATE INDEX "_top_banners_v_latest_idx" ON "cms"."_top_banners_v" USING btree ("latest");
  CREATE INDEX "_top_banners_v_autosave_idx" ON "cms"."_top_banners_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_top_banners_v_locales_locale_parent_id_unique" ON "cms"."_top_banners_v_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_top_banners_fk" FOREIGN KEY ("top_banners_id") REFERENCES "cms"."top_banners"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_top_banners_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("top_banners_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."top_banners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."top_banners_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_top_banners_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_top_banners_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."top_banners" CASCADE;
  DROP TABLE "cms"."top_banners_locales" CASCADE;
  DROP TABLE "cms"."_top_banners_v" CASCADE;
  DROP TABLE "cms"."_top_banners_v_locales" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_top_banners_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_top_banners_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "top_banners_id";
  DROP TYPE "cms"."enum_top_banners_status";
  DROP TYPE "cms"."enum__top_banners_v_version_status";
  DROP TYPE "cms"."enum__top_banners_v_published_locale";`)
}
