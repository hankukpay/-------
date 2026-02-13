ALTER TABLE "sub_category" ADD COLUMN "code" varchar(128);--> statement-breakpoint
CREATE UNIQUE INDEX "sub_category_code_uindex" ON "sub_category" USING btree ("code");