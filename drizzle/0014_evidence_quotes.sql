ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "evidence_quotes" jsonb;
--> statement-breakpoint
ALTER TABLE "pain_point" ADD COLUMN IF NOT EXISTS "counter_evidence" jsonb;
