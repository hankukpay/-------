ALTER TABLE "appointment" ALTER COLUMN "schedule_name" SET DATA TYPE varchar(1024);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "name" SET DATA TYPE varchar(512);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "email" SET DATA TYPE varchar(512);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "referral_code" SET DATA TYPE varchar(512);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "source_url" SET DATA TYPE varchar(4096);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "referer" SET DATA TYPE varchar(1024);--> statement-breakpoint
ALTER TABLE "appointment" ALTER COLUMN "host" SET DATA TYPE varchar(1024);