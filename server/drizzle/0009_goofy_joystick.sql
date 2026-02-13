CREATE TABLE IF NOT EXISTS "product_calculated_price" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"code" varchar(64) NOT NULL,
	"calculated_price" numeric NOT NULL,
	"percentage" numeric NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_calculated_price" ADD CONSTRAINT "product_calculated_price_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_calculated_price_code_uindex" ON "product_calculated_price" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_calculated_price_product_uindex" ON "product_calculated_price" USING btree ("product_id");