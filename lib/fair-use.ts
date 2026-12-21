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

export function getFreeMonthlyMessageLimit(): number {
  const raw = parseInt(process.env.FREE_MONTHLY_MESSAGE_LIMIT ?? "", 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 60;
}

export function getGiftFairUseMessagesPerMonth(): number {
  const raw = parseInt(process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH ?? "", 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : 600;
}

/**
 * Determines metering and cap behavior for a chat turn.
 *
 * Rules preserved:
 * - Crisis turns are ALWAYS unmetered and never blocked.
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
