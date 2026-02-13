DROP INDEX "google_service_feed_merchant_id_rank_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "merchants_palette_hospital_id_idx" ON "merchants" USING btree ("palette_hospital_id");