ALTER TABLE "event" ADD COLUMN "code" varchar(128);--> statement-breakpoint
CREATE UNIQUE INDEX "event_code_uindex" ON "event" USING btree ("code");