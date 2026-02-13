ALTER TABLE "google_service_feed" ALTER COLUMN "service_name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "google_service_feed" ALTER COLUMN "service_category" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "google_service_feed" ALTER COLUMN "service_description" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ALTER COLUMN "entity_url" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "merchants" ALTER COLUMN "entity_address" SET NOT NULL;