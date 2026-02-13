import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE SCHEMA "cms";
  
  ALTER TYPE "public"."_locales" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_posts_status" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__posts_v_version_status" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__posts_v_published_locale" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_pages_blocks_cta_buttons_buttons_link_type" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_pages_blocks_cta_buttons_buttons_link_appearance" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_pages_status" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__pages_v_blocks_cta_buttons_buttons_link_type" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__pages_v_blocks_cta_buttons_buttons_link_appearance" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__pages_v_version_status" SET SCHEMA "cms";
  ALTER TYPE "public"."enum__pages_v_published_locale" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_payload_jobs_log_state" SET SCHEMA "cms";
  ALTER TYPE "public"."enum_payload_jobs_task_slug" SET SCHEMA "cms";
  ALTER TABLE "public"."users_sessions" SET SCHEMA "cms";
  
  ALTER TABLE "public"."users" SET SCHEMA "cms";
  
  ALTER TABLE "public"."media" SET SCHEMA "cms";
  
  ALTER TABLE "public"."posts_populated_authors" SET SCHEMA "cms";
  
  ALTER TABLE "public"."posts" SET SCHEMA "cms";
  
  ALTER TABLE "public"."posts_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."posts_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_posts_v_version_populated_authors" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_posts_v" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_posts_v_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_posts_v_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."categories" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_blocks_html_embed" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_blocks_html_embed_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_blocks_cta_buttons_buttons" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_blocks_cta_buttons" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."pages_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_blocks_html_embed" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_blocks_html_embed_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_blocks_cta_buttons_buttons" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_blocks_cta_buttons" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_locales" SET SCHEMA "cms";
  
  ALTER TABLE "public"."_pages_v_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_jobs_log" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_jobs" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_locked_documents" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_locked_documents_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_preferences" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_preferences_rels" SET SCHEMA "cms";
  
  ALTER TABLE "public"."payload_migrations" SET SCHEMA "cms";
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "cms"."_locales" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_posts_status" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__posts_v_version_status" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__posts_v_published_locale" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_pages_blocks_cta_buttons_buttons_link_type" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_pages_blocks_cta_buttons_buttons_link_appearance" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_pages_status" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__pages_v_blocks_cta_buttons_buttons_link_type" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__pages_v_blocks_cta_buttons_buttons_link_appearance" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__pages_v_version_status" SET SCHEMA "public";
  ALTER TYPE "cms"."enum__pages_v_published_locale" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_payload_jobs_log_task_slug" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_payload_jobs_log_state" SET SCHEMA "public";
  ALTER TYPE "cms"."enum_payload_jobs_task_slug" SET SCHEMA "public";
  ALTER TABLE "cms"."users_sessions" SET SCHEMA "public";
  
  ALTER TABLE "cms"."users" SET SCHEMA "public";
  
  ALTER TABLE "cms"."media" SET SCHEMA "public";
  
  ALTER TABLE "cms"."posts_populated_authors" SET SCHEMA "public";
  
  ALTER TABLE "cms"."posts" SET SCHEMA "public";
  
  ALTER TABLE "cms"."posts_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."posts_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_posts_v_version_populated_authors" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_posts_v" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_posts_v_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_posts_v_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."categories" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_blocks_html_embed" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_blocks_html_embed_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_blocks_cta_buttons_buttons" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_blocks_cta_buttons" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."pages_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_blocks_html_embed" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_blocks_html_embed_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_blocks_cta_buttons_buttons" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_blocks_cta_buttons" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_locales" SET SCHEMA "public";
  
  ALTER TABLE "cms"."_pages_v_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_jobs_log" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_jobs" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_locked_documents" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_locked_documents_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_preferences" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_preferences_rels" SET SCHEMA "public";
  
  ALTER TABLE "cms"."payload_migrations" SET SCHEMA "public";
  
  DROP SCHEMA "cms";
  `)
}
