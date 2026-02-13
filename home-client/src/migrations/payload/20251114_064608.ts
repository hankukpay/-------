import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "cms"."search" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"priority" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."search_locales" (
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."search_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer
  );
  
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "search_id" integer;
  ALTER TABLE "cms"."search_locales" ADD CONSTRAINT "search_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."search_rels" ADD CONSTRAINT "search_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."search"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."search_rels" ADD CONSTRAINT "search_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "cms"."posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "search_updated_at_idx" ON "cms"."search" USING btree ("updated_at");
  CREATE INDEX "search_created_at_idx" ON "cms"."search" USING btree ("created_at");
  CREATE UNIQUE INDEX "search_locales_locale_parent_id_unique" ON "cms"."search_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "search_rels_order_idx" ON "cms"."search_rels" USING btree ("order");
  CREATE INDEX "search_rels_parent_idx" ON "cms"."search_rels" USING btree ("parent_id");
  CREATE INDEX "search_rels_path_idx" ON "cms"."search_rels" USING btree ("path");
  CREATE INDEX "search_rels_posts_id_idx" ON "cms"."search_rels" USING btree ("posts_id");
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_fk" FOREIGN KEY ("search_id") REFERENCES "cms"."search"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_search_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("search_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."search" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."search_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."search_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."search" CASCADE;
  DROP TABLE "cms"."search_locales" CASCADE;
  DROP TABLE "cms"."search_rels" CASCADE;
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_fk";
  
  DROP INDEX "cms"."payload_locked_documents_rels_search_id_idx";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "search_id";`)
}
