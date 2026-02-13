CREATE TABLE "simple_service" (
	"id" serial PRIMARY KEY NOT NULL,
	"merchant_id" integer NOT NULL,
	"service_name" text NOT NULL,
	"schedule_id" bigint NOT NULL,
	"schedule_tag_id" bigint NOT NULL
);
