CREATE TABLE "popup_redirects" (
	"id" integer PRIMARY KEY NOT NULL,
	"unique_key" text NOT NULL,
	"redirect_url" text NOT NULL,
	"end_date" date NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now(),
	"image_urls" jsonb
);
