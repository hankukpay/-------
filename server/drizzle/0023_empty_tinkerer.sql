CREATE TABLE IF NOT EXISTS "external_data"."influencer_and_partners" (
	"id" serial PRIMARY KEY NOT NULL,
	"no" varchar(512) NOT NULL,
	"type" varchar(512) NOT NULL,
	"name" varchar(512),
	"code" varchar(512) NOT NULL,
	"description" varchar(1024),
	"meta" jsonb,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone
);
