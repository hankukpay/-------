CREATE TABLE IF NOT EXISTS "doctor_profile" (
	"id" serial PRIMARY KEY NOT NULL,
	"director" boolean DEFAULT false NOT NULL,
	"name_ko" varchar(256) NOT NULL,
	"name_en" varchar(256),
	"name_zh" varchar(256),
	"name_ja" varchar(256),
	"position_ko" varchar(256),
	"position_en" varchar(256),
	"position_zh" varchar(256),
	"position_ja" varchar(256),
	"career_ko" text,
	"career_en" text,
	"career_zh" text,
	"career_ja" text,
	"image_web" varchar(512) NOT NULL,
	"image_mobile" varchar(512) NOT NULL,
	"order" integer,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "doctor_profile_order_uindex" ON "doctor_profile" USING btree ("order");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "doctor_profile_director_uindex" ON "doctor_profile" USING btree ("director") WHERE director = true;