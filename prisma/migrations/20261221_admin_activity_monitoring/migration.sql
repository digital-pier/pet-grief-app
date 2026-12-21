-- Admin Activity Tracking, Login History, and Admin Audit Log + RLS
-- Review before executing against Supabase PostgreSQL.

-- 1. User activity timestamps
ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS "last_login_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "last_active_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "users_last_active_at_idx"
  ON "public"."users"("last_active_at");

-- 2. Login event history
CREATE TABLE "public"."login_events" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "method" TEXT NOT NULL,
  "ip_address" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "login_events_user_id_created_at_idx"
  ON "public"."login_events"("user_id", "created_at");
CREATE INDEX "login_events_created_at_idx"
  ON "public"."login_events"("created_at");

-- 3. Admin audit log
CREATE TABLE "public"."admin_audit_logs" (
  "id" SERIAL PRIMARY KEY,
  "admin_user_id" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "action" TEXT NOT NULL,
  "target_type" TEXT NOT NULL,
  "target_id" TEXT NOT NULL,
  "details" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "admin_audit_logs_created_at_idx"
  ON "public"."admin_audit_logs"("created_at");
CREATE INDEX "admin_audit_logs_admin_user_id_idx"
  ON "public"."admin_audit_logs"("admin_user_id");

-- 4. Row Level Security (no public policies; Prisma connects as postgres role)
ALTER TABLE "public"."login_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."admin_audit_logs" ENABLE ROW LEVEL SECURITY;
