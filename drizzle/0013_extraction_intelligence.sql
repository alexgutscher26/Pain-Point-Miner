ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "confidence_score" double precision;
--> statement-breakpoint
ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "problem_category" text;
--> statement-breakpoint
ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "urgency_signals" jsonb;
--> statement-breakpoint
ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "post_sentiment" text;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "pain_point_confidenceScore_idx" ON "pain_point" USING btree ("confidence_score");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "pain_point_problemCategory_idx" ON "pain_point" USING btree ("problem_category");
--> statement-breakpoint
ALTER TABLE "scraper_run" ADD COLUMN IF NOT EXISTS "needs_manual_review" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "scraper_run" ADD COLUMN IF NOT EXISTS "average_confidence" double precision;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "extraction_cache" (
  "post_id" text NOT NULL,
  "prompt_version" text NOT NULL,
  "results" jsonb NOT NULL,
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updated_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
  PRIMARY KEY ("post_id", "prompt_version")
);
