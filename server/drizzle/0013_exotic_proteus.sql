ALTER TABLE "product_calculated_price" DROP CONSTRAINT "product_calculated_price_product_id_product_id_fk";
--> statement-breakpoint
DROP INDEX IF EXISTS "product_calculated_price_product_uindex";--> statement-breakpoint
DROP INDEX IF EXISTS "product_calculated_price_code_sale_price_uindex";--> statement-breakpoint
ALTER TABLE "product_calculated_price" DROP COLUMN IF EXISTS "product_id";