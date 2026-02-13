CREATE TABLE "google_service_feed" (
	"id" serial PRIMARY KEY NOT NULL,
	"merchant_id" integer NOT NULL,
	"service_name" jsonb,
	"service_category" jsonb,
	"service_description" jsonb,
	"rank" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_name" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_telephone" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_url" text;--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_location_latitude" real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_location_longitude" real DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ADD COLUMN "entity_address" text;