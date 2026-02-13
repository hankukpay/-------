ALTER TABLE "ad_landings"
    ADD COLUMN "palette_hospital_id" bigint;--> statement-breakpoint
ALTER TABLE "google_service_feed"
    ADD COLUMN "palette_hospital_id" bigint;--> statement-breakpoint
ALTER TABLE "reservations"
    ADD COLUMN "palette_hospital_id" bigint;--> statement-breakpoint
ALTER TABLE "simple_service"
    ADD COLUMN "palette_hospital_id" bigint;--> statement-breakpoint

UPDATE "ad_landings" AS al
SET "palette_hospital_id" = m."palette_hospital_id" FROM "merchants" AS m
WHERE al."merchant_id" = m."id"; --> statement-breakpoint

UPDATE "google_service_feed" AS gsf
SET "palette_hospital_id" = m."palette_hospital_id" FROM "merchants" AS m
WHERE gsf."merchant_id" = m."id";
--> statement-breakpoint

-- reservations 테이블
UPDATE "reservations" AS r
SET "palette_hospital_id" = m."palette_hospital_id" FROM "merchants" AS m
WHERE r."merchant_id" = m."id"; --> statement-breakpoint

UPDATE "simple_service" AS ss
SET "palette_hospital_id" = m."palette_hospital_id" FROM "merchants" AS m
WHERE ss."merchant_id" = m."id"; --> statement-breakpoint

ALTER TABLE "ad_landings"
    ALTER COLUMN "palette_hospital_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "google_service_feed"
    ALTER COLUMN "palette_hospital_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reservations"
    ALTER COLUMN "palette_hospital_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "simple_service"
    ALTER COLUMN "palette_hospital_id" SET NOT NULL;