import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."pages_blocks_media_content_media_items" ADD COLUMN "width_md" numeric;
  ALTER TABLE "cms"."_pages_v_blocks_media_content_media_items" ADD COLUMN "width_md" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."pages_blocks_media_content_media_items" DROP COLUMN "width_md";
  ALTER TABLE "cms"."_pages_v_blocks_media_content_media_items" DROP COLUMN "width_md";`)
}
