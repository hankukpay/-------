DO $$ BEGIN
 CREATE TYPE "public"."language_type_enum" AS ENUM('en', 'ja', 'zh', 'ko', 'th');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."sms_verification_status" AS ENUM('INIT', 'SENT', 'VERIFIED', 'FAIL');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."token_status_type" AS ENUM('ACTIVE', 'REVOKE');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."token_subject_type" AS ENUM('ADMIN', 'HOMEPAGE');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "event" (
	"id" serial PRIMARY KEY NOT NULL,
	"start_at" timestamp (3) with time zone,
	"end_at" timestamp (3) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "event_translate" (
	"event_id" integer NOT NULL,
	"language_type" "language_type_enum" NOT NULL,
	"name" varchar(256),
	"description" text,
	"image" varchar(256)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "event_product" (
	"event_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	CONSTRAINT "event_product_event_id_product_id_pk" PRIMARY KEY("event_id","product_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "main_category" (
	"id" serial PRIMARY KEY NOT NULL,
	"seq" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "main_category_translate" (
	"main_category_id" integer NOT NULL,
	"language_type" "language_type_enum" NOT NULL,
	"name" varchar(256)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "main_category_sub_category" (
	"main_category_id" integer NOT NULL,
	"sub_category_id" integer NOT NULL,
	CONSTRAINT "main_category_sub_category_main_category_id_sub_category_id_pk" PRIMARY KEY("main_category_id","sub_category_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "product" (
	"id" serial PRIMARY KEY NOT NULL,
	"seq" integer DEFAULT 0 NOT NULL,
	"amount" numeric DEFAULT '0' NOT NULL,
	"event_amount" numeric
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "product_translate" (
	"product_id" integer NOT NULL,
	"language_type" "language_type_enum" NOT NULL,
	"name" varchar(256),
	"description" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sms_verification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "sms_verification_status" DEFAULT 'INIT' NOT NULL,
	"country_code" varchar(6) NOT NULL,
	"mobile" varchar(30) NOT NULL,
	"code" varchar(6) NOT NULL,
	"request_id" varchar(256),
	"requested_at" timestamp (3) with time zone,
	"status_code" varchar(5),
	"status_name" varchar(100),
	"message" varchar(256),
	"expires_at" timestamp (3) with time zone,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sub_category" (
	"id" serial PRIMARY KEY NOT NULL,
	"seq" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sub_category_translate" (
	"sub_category_id" integer NOT NULL,
	"language_type" "language_type_enum" NOT NULL,
	"name" varchar(256),
	"description" text
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "sub_category_product" (
	"sub_category_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	CONSTRAINT "sub_category_product_sub_category_id_product_id_pk" PRIMARY KEY("sub_category_id","product_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "token" (
	"subject_type" "token_subject_type" NOT NULL,
	"status" "token_status_type" NOT NULL,
	"user_id" integer NOT NULL,
	"jti" varchar(256) NOT NULL,
	"hashed_refresh_token" varchar(256) NOT NULL,
	"issued_at" timestamp (3) with time zone NOT NULL,
	"expires_at" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "user" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(100) NOT NULL,
	"password" varchar(256) NOT NULL,
	"name" varchar(100) NOT NULL,
	"role" json NOT NULL,
	"updated_at" timestamp (3) with time zone,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_translate" ADD CONSTRAINT "event_translate_event_id_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."event"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_product" ADD CONSTRAINT "event_product_event_id_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."event"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_product" ADD CONSTRAINT "event_product_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "main_category_translate" ADD CONSTRAINT "main_category_translate_main_category_id_main_category_id_fk" FOREIGN KEY ("main_category_id") REFERENCES "public"."main_category"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "main_category_sub_category" ADD CONSTRAINT "main_category_sub_category_main_category_id_main_category_id_fk" FOREIGN KEY ("main_category_id") REFERENCES "public"."main_category"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "main_category_sub_category" ADD CONSTRAINT "main_category_sub_category_sub_category_id_sub_category_id_fk" FOREIGN KEY ("sub_category_id") REFERENCES "public"."sub_category"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_translate" ADD CONSTRAINT "product_translate_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "sub_category_translate" ADD CONSTRAINT "sub_category_translate_sub_category_id_sub_category_id_fk" FOREIGN KEY ("sub_category_id") REFERENCES "public"."sub_category"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "sub_category_product" ADD CONSTRAINT "sub_category_product_sub_category_id_sub_category_id_fk" FOREIGN KEY ("sub_category_id") REFERENCES "public"."sub_category"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "sub_category_product" ADD CONSTRAINT "sub_category_product_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "event_t_local_type_uindex" ON "event_translate" USING btree ("language_type","event_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "main_cate_t_local_type_uindex" ON "main_category_translate" USING btree ("language_type","main_category_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "product_t_local_type_uindex" ON "product_translate" USING btree ("language_type","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "sub_cate_t_local_type_uindex" ON "sub_category_translate" USING btree ("language_type","sub_category_id");