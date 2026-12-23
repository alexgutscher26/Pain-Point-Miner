CREATE TABLE IF NOT EXISTS "api_key" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "key_prefix" text NOT NULL,
  "key_hash" text NOT NULL,
  "user_id" text NOT NULL,
  "request_count" integer DEFAULT 0 NOT NULL,
  "rate_limit_per_minute" integer DEFAULT 120 NOT NULL,
  "last_used_at" timestamp(3),
  "revoked_at" timestamp(3),
  "created_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updated_at" timestamp(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "api_key_keyHash_key" ON "api_key" USING btree ("key_hash" ASC NULLS LAST);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "api_key_userId_idx" ON "api_key" USING btree ("user_id" ASC NULLS LAST);
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "api_key" ADD CONSTRAINT "api_key_userId_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
