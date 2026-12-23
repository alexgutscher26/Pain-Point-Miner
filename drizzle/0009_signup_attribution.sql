ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "utm_source" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "utm_medium" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "utm_campaign" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "utm_content" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "utm_term" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "signup_referrer" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "signup_landing_path" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "attribution_source" text;
