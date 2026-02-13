CREATE TABLE IF NOT EXISTS "foreign_phone_mapping" (
	"id" serial PRIMARY KEY NOT NULL,
	"hospital_id" varchar(50) NOT NULL,
	"phone_number" varchar(30) NOT NULL,
	"mapping_phone_number" varchar(30) NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "external_data"."influencer_and_partner" (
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
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "foreign_phone_mapping_phone_uindex" ON "foreign_phone_mapping" USING btree ("hospital_id","phone_number");