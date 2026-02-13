ALTER TABLE "product" ADD COLUMN "is_event_active" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "event_start_at" timestamp (3) with time zone;--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "event_end_at" timestamp (3) with time zone;

UPDATE product
SET event_start_at = event.start_at,
    event_end_at = event.end_at
FROM event_product
JOIN event ON event_product.event_id = event.id
WHERE product.id = event_product.product_id;
