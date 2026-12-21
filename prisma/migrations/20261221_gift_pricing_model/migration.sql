-- Phase 1: Gift-Based Pricing Model + Passwordless Magic-Link Auth + RLS
-- Review before executing against Supabase PostgreSQL.

-- 1. Enums
CREATE TYPE "GiftPackSource" AS ENUM ('CLINIC', 'INDIVIDUAL');
CREATE TYPE "GiftCodeStatus" AS ENUM ('UNREDEEMED', 'REDEEMED', 'VOID');

-- 2. User gift fields
ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS "is_gifted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "giver_display_name" TEXT;

-- 3. GiftPack table
CREATE TABLE "public"."gift_packs" (
  "id" SERIAL PRIMARY KEY,
  "source" "GiftPackSource" NOT NULL,
  "clinic_name" TEXT,
  "buyer_name" TEXT,
  "buyer_email" TEXT,
  "delivery_method" TEXT,
  "recipient_email" TEXT,
  "quantity" INTEGER NOT NULL,
  "stripe_session_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "gift_packs_stripe_session_id_key"
  ON "public"."gift_packs"("stripe_session_id");
CREATE INDEX "gift_packs_source_created_at_idx"
  ON "public"."gift_packs"("source", "created_at");

-- 4. GiftCode table
CREATE TABLE "public"."gift_codes" (
  "id" SERIAL PRIMARY KEY,
  "code" TEXT NOT NULL,
  "pack_id" INTEGER NOT NULL REFERENCES "public"."gift_packs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "giver_display_name" TEXT NOT NULL,
  "giver_note" TEXT,
  "status" "GiftCodeStatus" NOT NULL DEFAULT 'UNREDEEMED',
  "redeemed_by_user_id" INTEGER REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "redeemed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "gift_codes_code_key" ON "public"."gift_codes"("code");
CREATE INDEX "gift_codes_pack_id_idx" ON "public"."gift_codes"("pack_id");
CREATE INDEX "gift_codes_status_idx" ON "public"."gift_codes"("status");
CREATE INDEX "gift_codes_redeemed_by_user_id_idx" ON "public"."gift_codes"("redeemed_by_user_id");

-- 5. MagicLinkToken table (stores SHA-256 hashes of single-use tokens only)
CREATE TABLE "public"."magic_link_tokens" (
  "id" SERIAL PRIMARY KEY,
  "token_hash" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT,
  "gift_code" TEXT,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "consumed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "magic_link_tokens_token_hash_key"
  ON "public"."magic_link_tokens"("token_hash");
CREATE INDEX "magic_link_tokens_email_idx"
  ON "public"."magic_link_tokens"("email");
CREATE INDEX "magic_link_tokens_expires_at_idx"
  ON "public"."magic_link_tokens"("expires_at");

-- 6. Row Level Security (no public policies; Prisma connects as postgres role)
ALTER TABLE "public"."gift_packs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."gift_codes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."magic_link_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."output_flags" ENABLE ROW LEVEL SECURITY;
