ALTER TABLE "event" ADD COLUMN "seq" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "event" DROP COLUMN IF EXISTS "start_at";--> statement-breakpoint
ALTER TABLE "event" DROP COLUMN IF EXISTS "end_at";

UPDATE "event"
SET "seq" = subquery.seq
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS seq
  FROM "event"
) AS subquery
WHERE "event".id = subquery.id;
