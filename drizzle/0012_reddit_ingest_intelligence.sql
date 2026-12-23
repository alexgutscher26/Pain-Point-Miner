CREATE TABLE IF NOT EXISTS "saved_reply" (
  "id" text PRIMARY KEY NOT NULL,
  "run_id" text NOT NULL,
  "user_id" text NOT NULL,
  "workspace_id" text,
  "post_id" text NOT NULL,
  "subreddit" text,
  "comment_id" text NOT NULL,
  "parent_id" text,
  "body" text NOT NULL,
  "author" text,
  "score" integer DEFAULT 0 NOT NULL,
  "permalink" text,
  "depth" integer DEFAULT 0 NOT NULL,
  "created_utc" integer NOT NULL,
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scraper" ADD COLUMN IF NOT EXISTS "flairFilters" text[] DEFAULT '{}'::text[];
--> statement-breakpoint
ALTER TABLE "scraper" ADD COLUMN IF NOT EXISTS "botAccountFilter" boolean DEFAULT true NOT NULL;
--> statement-breakpoint
ALTER TABLE "scraper" ADD COLUMN IF NOT EXISTS "includeSavedReplies" boolean DEFAULT true NOT NULL;
--> statement-breakpoint
ALTER TABLE "scraper" ADD COLUMN IF NOT EXISTS "skipLinkOnlyPosts" boolean DEFAULT true NOT NULL;
--> statement-breakpoint
ALTER TABLE "scraper_post" ADD COLUMN IF NOT EXISTS "flair" text;
--> statement-breakpoint
ALTER TABLE "scraper_post" ADD COLUMN IF NOT EXISTS "awards" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE "scraper_post" ADD COLUMN IF NOT EXISTS "crosspostSubreddits" text[] DEFAULT '{}'::text[];
--> statement-breakpoint
ALTER TABLE "scraper_post" ADD COLUMN IF NOT EXISTS "isCrosspost" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "saved_reply" ADD CONSTRAINT "saved_reply_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "public"."scraper_run"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "saved_reply" ADD CONSTRAINT "saved_reply_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saved_reply_run_id_idx" ON "saved_reply" USING btree ("run_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saved_reply_post_id_idx" ON "saved_reply" USING btree ("post_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saved_reply_subreddit_idx" ON "saved_reply" USING btree ("subreddit");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "saved_reply_score_idx" ON "saved_reply" USING btree ("score");
