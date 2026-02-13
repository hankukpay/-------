ALTER TABLE "public"."event_translate" ALTER COLUMN "language_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "public"."main_category_translate" ALTER COLUMN "language_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "public"."product_translate" ALTER COLUMN "language_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "public"."sub_category_translate" ALTER COLUMN "language_type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."language_type_enum";--> statement-breakpoint
CREATE TYPE "public"."language_type_enum" AS ENUM('en', 'ja', 'zh', 'ko');--> statement-breakpoint
ALTER TABLE "public"."event_translate" ALTER COLUMN "language_type" SET DATA TYPE "public"."language_type_enum" USING "language_type"::"public"."language_type_enum";--> statement-breakpoint
ALTER TABLE "public"."main_category_translate" ALTER COLUMN "language_type" SET DATA TYPE "public"."language_type_enum" USING "language_type"::"public"."language_type_enum";--> statement-breakpoint
ALTER TABLE "public"."product_translate" ALTER COLUMN "language_type" SET DATA TYPE "public"."language_type_enum" USING "language_type"::"public"."language_type_enum";--> statement-breakpoint
ALTER TABLE "public"."sub_category_translate" ALTER COLUMN "language_type" SET DATA TYPE "public"."language_type_enum" USING "language_type"::"public"."language_type_enum";