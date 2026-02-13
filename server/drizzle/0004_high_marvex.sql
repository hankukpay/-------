ALTER TABLE "product" ADD COLUMN "display_on_homepage" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "code" varchar(64);--> statement-breakpoint
ALTER TABLE "product_translate" ADD COLUMN "post_treatment_precautions" text;--> statement-breakpoint
ALTER TABLE "product_translate" ADD COLUMN "other_recommendations" text;--> statement-breakpoint
ALTER TABLE "product_translate" ADD COLUMN "notes" text;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_code_uindex" ON "product" USING btree ("code");