ALTER TABLE "profile" ADD COLUMN "search_indexable" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "search_indexable" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "profile_search_indexable_idx" ON "profile" USING btree ("search_indexable");--> statement-breakpoint
CREATE INDEX "project_search_indexable_idx" ON "project" USING btree ("search_indexable");