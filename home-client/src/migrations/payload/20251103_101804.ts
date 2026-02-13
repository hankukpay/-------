import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."posts" DROP CONSTRAINT "posts_hero_image_id_media_id_fk";
  
  ALTER TABLE "cms"."_posts_v" DROP CONSTRAINT "_posts_v_version_hero_image_id_media_id_fk";
  
  DROP INDEX "cms"."posts_hero_image_idx";
  DROP INDEX "cms"."_posts_v_version_version_hero_image_idx";
  ALTER TABLE "cms"."posts_locales" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "cms"."_posts_v_locales" ADD COLUMN "version_hero_image_id" integer;
  ALTER TABLE "cms"."posts_locales" ADD CONSTRAINT "posts_locales_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_hero_image_idx" ON "cms"."posts_locales" USING btree ("hero_image_id","_locale");
  CREATE INDEX "_posts_v_version_version_hero_image_idx" ON "cms"."_posts_v_locales" USING btree ("version_hero_image_id","_locale");
  ALTER TABLE "cms"."posts" DROP COLUMN "hero_image_id";
  ALTER TABLE "cms"."_posts_v" DROP COLUMN "version_hero_image_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."posts_locales" DROP CONSTRAINT "posts_locales_hero_image_id_media_id_fk";
  
  ALTER TABLE "cms"."_posts_v_locales" DROP CONSTRAINT "_posts_v_locales_version_hero_image_id_media_id_fk";
  
  DROP INDEX "cms"."posts_hero_image_idx";
  DROP INDEX "cms"."_posts_v_version_version_hero_image_idx";
  ALTER TABLE "cms"."posts" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "cms"."_posts_v" ADD COLUMN "version_hero_image_id" integer;
  ALTER TABLE "cms"."posts" ADD CONSTRAINT "posts_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_hero_image_idx" ON "cms"."posts" USING btree ("hero_image_id");
  CREATE INDEX "_posts_v_version_version_hero_image_idx" ON "cms"."_posts_v" USING btree ("version_hero_image_id");
  ALTER TABLE "cms"."posts_locales" DROP COLUMN "hero_image_id";
  ALTER TABLE "cms"."_posts_v_locales" DROP COLUMN "version_hero_image_id";`)
}
