ALTER TABLE "user" ADD COLUMN "terms_version" text DEFAULT '2.0';--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "terms_accepted_at" timestamp with time zone;