CREATE TABLE IF NOT EXISTS "extraction_failures" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "scraper_id" text NOT NULL,
  "workspace_id" text,
  "run_id" text,
  "request_id" text,
  "post_id" text,
  "subreddit" text,
  "post_title" text,
  "post_url" text,
  "payload" jsonb,
  "error_message" text NOT NULL,
  "attempt_count" integer DEFAULT 1 NOT NULL,
  "status" text DEFAULT 'pending' NOT NULL,
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updated_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "extraction_failures_status_createdAt_idx" ON "extraction_failures" USING btree ("status" ASC NULLS LAST, "created_at" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "extraction_failures_userId_createdAt_idx" ON "extraction_failures" USING btree ("user_id" ASC NULLS LAST, "created_at" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "extraction_failures_runId_idx" ON "extraction_failures" USING btree ("run_id" ASC NULLS LAST);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "extraction_failures" ADD CONSTRAINT "extraction_failures_userId_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "extraction_failures" ADD CONSTRAINT "extraction_failures_scraperId_fkey" FOREIGN KEY ("scraper_id") REFERENCES "public"."scraper"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "billing_audit_log" (
  "id" text PRIMARY KEY NOT NULL,
  "event" text NOT NULL,
  "user_id" text NOT NULL,
  "actor_id" text,
  "actor_type" text DEFAULT 'user' NOT NULL,
  "workspace_id" text,
  "request_id" text,
  "source" text,
  "resource_type" text,
  "resource_id" text,
  "amount_usd" double precision,
  "credits" integer,
  "plan_from" text,
  "plan_to" text,
  "ltd_tier" text,
  "metadata" jsonb,
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "billing_audit_log_userId_createdAt_idx" ON "billing_audit_log" USING btree ("user_id" ASC NULLS LAST, "created_at" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "billing_audit_log_event_createdAt_idx" ON "billing_audit_log" USING btree ("event" ASC NULLS LAST, "created_at" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "billing_audit_log_requestId_idx" ON "billing_audit_log" USING btree ("request_id" ASC NULLS LAST);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "billing_audit_log" ADD CONSTRAINT "billing_audit_log_userId_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "ops_alert_log" (
  "id" text PRIMARY KEY NOT NULL,
  "alert_type" text NOT NULL,
  "severity" text DEFAULT 'warning' NOT NULL,
  "window_start" timestamp(3) NOT NULL,
  "window_end" timestamp(3) NOT NULL,
  "observed_rate" double precision NOT NULL,
  "threshold" double precision NOT NULL,
  "error_count" integer DEFAULT 0 NOT NULL,
  "total_count" integer DEFAULT 0 NOT NULL,
  "message" text NOT NULL,
  "notified" boolean DEFAULT false NOT NULL,
  "channels" text[] DEFAULT '{}'::text[],
  "metadata" jsonb,
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ops_alert_log_alertType_createdAt_idx" ON "ops_alert_log" USING btree ("alert_type" ASC NULLS LAST, "created_at" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "ops_alert_log_createdAt_idx" ON "ops_alert_log" USING btree ("created_at" ASC NULLS LAST);
