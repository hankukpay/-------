ALTER TABLE "appointment" ADD COLUMN "deleted_at" timestamp (3) with time zone;--> statement-breakpoint
ALTER TABLE "appointment" ADD COLUMN "updated_at" timestamp (3) with time zone;