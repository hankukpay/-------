import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "cms"."product_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar,
  	"slug_lock" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "cms"."posts_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "cms"."_posts_v_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD COLUMN "product_categories_id" integer;
  CREATE UNIQUE INDEX "product_categories_slug_idx" ON "cms"."product_categories" USING btree ("slug");
  CREATE INDEX "product_categories_updated_at_idx" ON "cms"."product_categories" USING btree ("updated_at");
  CREATE INDEX "product_categories_created_at_idx" ON "cms"."product_categories" USING btree ("created_at");
  ALTER TABLE "cms"."posts_rels" ADD CONSTRAINT "posts_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "cms"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "cms"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "cms"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_rels_product_categories_id_idx" ON "cms"."posts_rels" USING btree ("product_categories_id");
  CREATE INDEX "_posts_v_rels_product_categories_id_idx" ON "cms"."_posts_v_rels" USING btree ("product_categories_id");
  CREATE INDEX "payload_locked_documents_rels_product_categories_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("product_categories_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."product_categories" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."product_categories" CASCADE;
  ALTER TABLE "cms"."posts_rels" DROP CONSTRAINT "posts_rels_product_categories_fk";
  
  ALTER TABLE "cms"."_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_product_categories_fk";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_product_categories_fk";
  
  DROP INDEX "cms"."posts_rels_product_categories_id_idx";
  DROP INDEX "cms"."_posts_v_rels_product_categories_id_idx";
  DROP INDEX "cms"."payload_locked_documents_rels_product_categories_id_idx";
  ALTER TABLE "cms"."posts_rels" DROP COLUMN "product_categories_id";
  ALTER TABLE "cms"."_posts_v_rels" DROP COLUMN "product_categories_id";
  ALTER TABLE "cms"."payload_locked_documents_rels" DROP COLUMN "product_categories_id";`)
}
