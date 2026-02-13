import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_pages_blocks_media_content_media_items_aspect_ratio" AS ENUM('auto', '1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16', '21:9');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_media_items_object_fit" AS ENUM('cover', 'contain');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_media_items_interaction" AS ENUM('none', 'link', 'login');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_media_items_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_mode" AS ENUM('flex', 'float');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_direction" AS ENUM('row', 'column');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_direction_md" AS ENUM('row', 'column');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_justify" AS ENUM('start', 'center', 'end', 'between', 'around');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_justify_md" AS ENUM('start', 'center', 'end', 'between', 'around');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_align" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_align_md" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_wrap" AS ENUM('wrap', 'nowrap');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_flex_wrap_md" AS ENUM('wrap', 'nowrap');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_float_position" AS ENUM('left', 'right');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_layout_float_stack_direction" AS ENUM('column', 'row');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_box_style_variant" AS ENUM('plain', 'outline');
  CREATE TYPE "cms"."enum_pages_blocks_media_content_box_style_shadow" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_media_items_aspect_ratio" AS ENUM('auto', '1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16', '21:9');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_media_items_object_fit" AS ENUM('cover', 'contain');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_media_items_interaction" AS ENUM('none', 'link', 'login');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_media_items_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_mode" AS ENUM('flex', 'float');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_direction" AS ENUM('row', 'column');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_direction_md" AS ENUM('row', 'column');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_justify" AS ENUM('start', 'center', 'end', 'between', 'around');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_justify_md" AS ENUM('start', 'center', 'end', 'between', 'around');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_align" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_align_md" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap" AS ENUM('wrap', 'nowrap');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap_md" AS ENUM('wrap', 'nowrap');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_float_position" AS ENUM('left', 'right');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_layout_float_stack_direction" AS ENUM('column', 'row');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_box_style_variant" AS ENUM('plain', 'outline');
  CREATE TYPE "cms"."enum__pages_v_blocks_media_content_box_style_shadow" AS ENUM('none', 'sm', 'md', 'lg');
  CREATE TABLE "cms"."pages_blocks_media_content_media_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"width" numeric,
  	"aspect_ratio" "cms"."enum_pages_blocks_media_content_media_items_aspect_ratio" DEFAULT 'auto',
  	"object_fit" "cms"."enum_pages_blocks_media_content_media_items_object_fit" DEFAULT 'cover',
  	"interaction" "cms"."enum_pages_blocks_media_content_media_items_interaction" DEFAULT 'none',
  	"link_type" "cms"."enum_pages_blocks_media_content_media_items_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean DEFAULT false,
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_media_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"layout_mode" "cms"."enum_pages_blocks_media_content_layout_mode" DEFAULT 'flex',
  	"layout_gap" numeric DEFAULT 16,
  	"layout_flex_direction" "cms"."enum_pages_blocks_media_content_layout_flex_direction" DEFAULT 'row',
  	"layout_flex_direction_md" "cms"."enum_pages_blocks_media_content_layout_flex_direction_md",
  	"layout_flex_justify" "cms"."enum_pages_blocks_media_content_layout_flex_justify" DEFAULT 'center',
  	"layout_flex_justify_md" "cms"."enum_pages_blocks_media_content_layout_flex_justify_md",
  	"layout_flex_align" "cms"."enum_pages_blocks_media_content_layout_flex_align" DEFAULT 'center',
  	"layout_flex_align_md" "cms"."enum_pages_blocks_media_content_layout_flex_align_md",
  	"layout_flex_wrap" "cms"."enum_pages_blocks_media_content_layout_flex_wrap" DEFAULT 'nowrap',
  	"layout_flex_wrap_md" "cms"."enum_pages_blocks_media_content_layout_flex_wrap_md",
  	"layout_float_position" "cms"."enum_pages_blocks_media_content_layout_float_position" DEFAULT 'left',
  	"layout_float_max_width" numeric DEFAULT 60,
  	"layout_float_stack_direction" "cms"."enum_pages_blocks_media_content_layout_float_stack_direction" DEFAULT 'column',
  	"box_style_variant" "cms"."enum_pages_blocks_media_content_box_style_variant" DEFAULT 'plain',
  	"box_style_shadow" "cms"."enum_pages_blocks_media_content_box_style_shadow" DEFAULT 'none',
  	"box_style_border_radius" numeric DEFAULT 24,
  	"box_style_border_color" varchar DEFAULT 'black',
  	"box_style_border_width" numeric DEFAULT 4,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_media_content_media_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"width" numeric,
  	"aspect_ratio" "cms"."enum__pages_v_blocks_media_content_media_items_aspect_ratio" DEFAULT 'auto',
  	"object_fit" "cms"."enum__pages_v_blocks_media_content_media_items_object_fit" DEFAULT 'cover',
  	"interaction" "cms"."enum__pages_v_blocks_media_content_media_items_interaction" DEFAULT 'none',
  	"link_type" "cms"."enum__pages_v_blocks_media_content_media_items_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean DEFAULT false,
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_media_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"layout_mode" "cms"."enum__pages_v_blocks_media_content_layout_mode" DEFAULT 'flex',
  	"layout_gap" numeric DEFAULT 16,
  	"layout_flex_direction" "cms"."enum__pages_v_blocks_media_content_layout_flex_direction" DEFAULT 'row',
  	"layout_flex_direction_md" "cms"."enum__pages_v_blocks_media_content_layout_flex_direction_md",
  	"layout_flex_justify" "cms"."enum__pages_v_blocks_media_content_layout_flex_justify" DEFAULT 'center',
  	"layout_flex_justify_md" "cms"."enum__pages_v_blocks_media_content_layout_flex_justify_md",
  	"layout_flex_align" "cms"."enum__pages_v_blocks_media_content_layout_flex_align" DEFAULT 'center',
  	"layout_flex_align_md" "cms"."enum__pages_v_blocks_media_content_layout_flex_align_md",
  	"layout_flex_wrap" "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap" DEFAULT 'nowrap',
  	"layout_flex_wrap_md" "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap_md",
  	"layout_float_position" "cms"."enum__pages_v_blocks_media_content_layout_float_position" DEFAULT 'left',
  	"layout_float_max_width" numeric DEFAULT 60,
  	"layout_float_stack_direction" "cms"."enum__pages_v_blocks_media_content_layout_float_stack_direction" DEFAULT 'column',
  	"box_style_variant" "cms"."enum__pages_v_blocks_media_content_box_style_variant" DEFAULT 'plain',
  	"box_style_shadow" "cms"."enum__pages_v_blocks_media_content_box_style_shadow" DEFAULT 'none',
  	"box_style_border_radius" numeric DEFAULT 24,
  	"box_style_border_color" varchar DEFAULT 'black',
  	"box_style_border_width" numeric DEFAULT 4,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "cms"."pages_blocks_media_content_media_items" ADD CONSTRAINT "pages_blocks_media_content_media_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_media_content_media_items" ADD CONSTRAINT "pages_blocks_media_content_media_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_media_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_media_content" ADD CONSTRAINT "pages_blocks_media_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_media_content_media_items" ADD CONSTRAINT "_pages_v_blocks_media_content_media_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_media_content_media_items" ADD CONSTRAINT "_pages_v_blocks_media_content_media_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_media_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_media_content" ADD CONSTRAINT "_pages_v_blocks_media_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_media_content_media_items_order_idx" ON "cms"."pages_blocks_media_content_media_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_media_content_media_items_parent_id_idx" ON "cms"."pages_blocks_media_content_media_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_media_content_media_items_image_idx" ON "cms"."pages_blocks_media_content_media_items" USING btree ("image_id");
  CREATE INDEX "pages_blocks_media_content_order_idx" ON "cms"."pages_blocks_media_content" USING btree ("_order");
  CREATE INDEX "pages_blocks_media_content_parent_id_idx" ON "cms"."pages_blocks_media_content" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_media_content_path_idx" ON "cms"."pages_blocks_media_content" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_media_content_media_items_order_idx" ON "cms"."_pages_v_blocks_media_content_media_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_media_content_media_items_parent_id_idx" ON "cms"."_pages_v_blocks_media_content_media_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_media_content_media_items_image_idx" ON "cms"."_pages_v_blocks_media_content_media_items" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_media_content_order_idx" ON "cms"."_pages_v_blocks_media_content" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_media_content_parent_id_idx" ON "cms"."_pages_v_blocks_media_content" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_media_content_path_idx" ON "cms"."_pages_v_blocks_media_content" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."pages_blocks_media_content_media_items" CASCADE;
  DROP TABLE "cms"."pages_blocks_media_content" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_media_content_media_items" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_media_content" CASCADE;
  DROP TYPE "cms"."enum_pages_blocks_media_content_media_items_aspect_ratio";
  DROP TYPE "cms"."enum_pages_blocks_media_content_media_items_object_fit";
  DROP TYPE "cms"."enum_pages_blocks_media_content_media_items_interaction";
  DROP TYPE "cms"."enum_pages_blocks_media_content_media_items_link_type";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_mode";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_direction";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_direction_md";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_justify";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_justify_md";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_align";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_align_md";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_wrap";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_flex_wrap_md";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_float_position";
  DROP TYPE "cms"."enum_pages_blocks_media_content_layout_float_stack_direction";
  DROP TYPE "cms"."enum_pages_blocks_media_content_box_style_variant";
  DROP TYPE "cms"."enum_pages_blocks_media_content_box_style_shadow";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_media_items_aspect_ratio";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_media_items_object_fit";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_media_items_interaction";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_media_items_link_type";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_mode";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_direction";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_direction_md";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_justify";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_justify_md";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_align";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_align_md";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_flex_wrap_md";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_float_position";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_layout_float_stack_direction";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_box_style_variant";
  DROP TYPE "cms"."enum__pages_v_blocks_media_content_box_style_shadow";`)
}
