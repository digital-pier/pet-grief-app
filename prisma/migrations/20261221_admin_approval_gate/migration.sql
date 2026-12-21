-- Admin Approval Gate + Cross-Instance Chat Burst Index
-- Review before executing against Supabase PostgreSQL.

-- 1. Add approved_at column on users
ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS "approved_at" TIMESTAMP(3);

-- 2. Backfill existing active users so current accounts and admins keep access
UPDATE "public"."users"
SET "approved_at" = CURRENT_TIMESTAMP
WHERE "approved_at" IS NULL AND "deleted_at" IS NULL;

-- 3. Index chat_logs(user_id, created_at) for fast cross-instance burst rate checks
CREATE INDEX IF NOT EXISTS "chat_logs_user_id_created_at_idx"
  ON "public"."chat_logs"("user_id", "created_at");
