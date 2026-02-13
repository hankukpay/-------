CREATE TABLE "pltt_auth_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"palette_hospital_id" bigint NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "pltt_auth_tokens_palette_hospital_id_idx" ON "pltt_auth_tokens" USING btree ("palette_hospital_id");