CREATE TABLE "merchants" (
	"id" serial PRIMARY KEY NOT NULL,
	"title_ko" text NOT NULL,
	"description_ko" text,
	"tags_ko" jsonb,
	"title_en" text,
	"description_en" text,
	"tags_en" jsonb,
	"title_zh" text,
	"description_zh" text,
	"tags_zh" jsonb,
	"title_ja" text,
	"description_ja" text,
	"tags_ja" jsonb,
	"phone_number" text,
	"address" text,
	"operating_hours" jsonb
);
