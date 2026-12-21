export interface ChatAccessUser {
  isAdmin: boolean;
  planTier: string;
  isGifted: boolean;
}

export type ChatAccessDecision =
  | { metered: false; reason: "crisis" | "admin" | "existing_paid" }
  | {
      metered: true;
      limit: number;
      errorCode: "fair_use_pause" | "chat_limit_reached";
      status: 429 | 403;
    };

export const CHAT_BURST_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const CRISIS_SAFETY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getFreeMonthlyMessageLimit(): number {
  const raw = parseInt(process.env.FREE_MONTHLY_MESSAGE_LIMIT ?? "", 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 60;
}

export function getGiftFairUseMessagesPerMonth(): number {
  const raw = parseInt(process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH ?? "", 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 600;
}

export function getChatBurstLimit15m(): number {
  const raw = parseInt(process.env.CHAT_BURST_LIMIT_15M ?? "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 20;
}

export function getCrisisDailySafetyCap(): number {
  const raw = parseInt(process.env.CRISIS_DAILY_SAFETY_CAP ?? "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 60;
}

export function isUserApprovedForChat(
  user: { isAdmin: boolean; approvedAt: Date | null },
  approvalRequired: boolean,
): boolean {
  if (!approvalRequired) return true;
  if (user.isAdmin) return true;
  return user.approvedAt !== null;
}

/**
 * Cross-instance Postgres burst safeguard (protects against multi-lambda bursts
 * and scripted loops abusing the crisis exemption).
 */
export function checkCrossInstanceBurstCap(args: {
  recent15mCount: number;
  recent24hCount: number;
  isAdmin: boolean;
  isCrisis: boolean;
}): { allowed: true } | { allowed: false; errorCode: "rate_limited"; status: 429 } {
  if (args.isAdmin) return { allowed: true };

  if (args.recent15mCount >= getChatBurstLimit15m()) {
    return { allowed: false, errorCode: "rate_limited", status: 429 };
  }

  if (args.isCrisis && args.recent24hCount >= getCrisisDailySafetyCap()) {
    return { allowed: false, errorCode: "rate_limited", status: 429 };
  }

  return { allowed: true };
}

/**
 * Determines metering and cap behavior for a chat turn.
 *
 * Rules preserved:
 * - Crisis turns are ALWAYS unmetered and never paywalled.
 * - Admins and existing paid users (planTier !== "free") keep unrestricted access.
 * - Gifted users get a quiet server-side fair-use cap with no visible meter or paywall.
 * - Ungifted free users keep the existing monthly free allowance with no purchase prompts.
 */
export function resolveChatAccessPolicy(
  user: ChatAccessUser,
  isCrisis: boolean,
): ChatAccessDecision {
  if (isCrisis) {
    return { metered: false, reason: "crisis" };
  }
  if (user.isAdmin) {
    return { metered: false, reason: "admin" };
  }
  if (user.planTier !== "free") {
    return { metered: false, reason: "existing_paid" };
  }
  if (user.isGifted) {
    return {
      metered: true,
      limit: getGiftFairUseMessagesPerMonth(),
      errorCode: "fair_use_pause",
      status: 429,
    };
  }
  return {
    metered: true,
    limit: getFreeMonthlyMessageLimit(),
    errorCode: "chat_limit_reached",
    status: 403,
  };
}
