import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_landing_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__landing_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__landing_pages_v_published_locale" AS ENUM('en', 'ja', 'zh', 'ko');
  CREATE TABLE "cms"."landing_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"slug_lock" boolean DEFAULT true,
  	"html" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_landing_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."_landing_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_slug_lock" boolean DEFAULT true,
  	"version_html" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__landing_pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "cms"."enum__landing_pages_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "landing_pages_id" integer;
  ALTER TABLE "cms"."_landing_pages_v" ADD CONSTRAINT "_landing_pages_v_parent_id_landing_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."landing_pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "landing_pages_slug_idx" ON "cms"."landing_pages" USING btree ("slug");
  CREATE INDEX "landing_pages_updated_at_idx" ON "cms"."landing_pages" USING btree ("updated_at");
  CREATE INDEX "landing_pages_created_at_idx" ON "cms"."landing_pages" USING btree ("created_at");
  CREATE INDEX "landing_pages__status_idx" ON "cms"."landing_pages" USING btree ("_status");
  CREATE INDEX "_landing_pages_v_parent_idx" ON "cms"."_landing_pages_v" USING btree ("parent_id");
  CREATE INDEX "_landing_pages_v_version_version_slug_idx" ON "cms"."_landing_pages_v" USING btree ("version_slug");
  CREATE INDEX "_landing_pages_v_version_version_updated_at_idx" ON "cms"."_landing_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_landing_pages_v_version_version_created_at_idx" ON "cms"."_landing_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_landing_pages_v_version_version__status_idx" ON "cms"."_landing_pages_v" USING btree ("version__status");
  CREATE INDEX "_landing_pages_v_created_at_idx" ON "cms"."_landing_pages_v" USING btree ("created_at");
  CREATE INDEX "_landing_pages_v_updated_at_idx" ON "cms"."_landing_pages_v" USING btree ("updated_at");
  CREATE INDEX "_landing_pages_v_snapshot_idx" ON "cms"."_landing_pages_v" USING btree ("snapshot");
  CREATE INDEX "_landing_pages_v_published_locale_idx" ON "cms"."_landing_pages_v" USING btree ("published_locale");
  CREATE INDEX "_landing_pages_v_latest_idx" ON "cms"."_landing_pages_v" USING btree ("latest");
  CREATE INDEX "_landing_pages_v_autosave_idx" ON "cms"."_landing_pages_v" USING btree ("autosave");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_landing_pages_fk" FOREIGN KEY ("landing_pages_id") REFERENCES "cms"."landing_pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_landing_pages_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("landing_pages_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."landing_pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_landing_pages_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."landing_pages" CASCADE;
  DROP TABLE "cms"."_landing_pages_v" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_landing_pages_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_landing_pages_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "landing_pages_id";
  DROP TYPE "cms"."enum_landing_pages_status";
  DROP TYPE "cms"."enum__landing_pages_v_version_status";
  DROP TYPE "cms"."enum__landing_pages_v_published_locale";`)
}
