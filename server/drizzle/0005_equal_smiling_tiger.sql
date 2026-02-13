ALTER TABLE "product" RENAME COLUMN "event_amount" TO "origin_amount";--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "amount" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "product" ALTER COLUMN "amount" DROP NOT NULL;