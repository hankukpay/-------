CREATE TABLE "ad_landings" (
	"id" serial PRIMARY KEY NOT NULL,
	"merchant_id" integer NOT NULL,
	"schedule_id" bigint NOT NULL,
	"ad_image_url" text,
	"request_placeholder_text" text
);
