import { afterEach, describe, expect, it } from "vitest";
import { resolveChatAccessPolicy } from "@/lib/fair-use";

describe("chat access and quiet fair-use cap", () => {
  const originalFree = process.env.FREE_MONTHLY_MESSAGE_LIMIT;
  const originalGift = process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH;

  afterEach(() => {
    if (originalFree === undefined) delete process.env.FREE_MONTHLY_MESSAGE_LIMIT;
    else process.env.FREE_MONTHLY_MESSAGE_LIMIT = originalFree;

    if (originalGift === undefined) delete process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH;
    else process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH = originalGift;
  });

  it("enforces quiet fair-use cap for gifted users without a paywall error", () => {
    process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH = "450";

    const policy = resolveChatAccessPolicy(
      { isAdmin: false, planTier: "free", isGifted: true },
      false,
    );

    expect(policy).toEqual({
      metered: true,
      limit: 450,
      errorCode: "fair_use_pause",
      status: 429,
    });
  });

  it("defaults gifted fair-use cap to 600 messages/month", () => {
    delete process.env.GIFT_FAIR_USE_MESSAGES_PER_MONTH;

    const policy = resolveChatAccessPolicy(
      { isAdmin: false, planTier: "free", isGifted: true },
      false,
    );

    expect(policy).toEqual({
      metered: true,
      limit: 600,
      errorCode: "fair_use_pause",
      status: 429,
    });
  });

  it("keeps crisis support completely unmetered for free, gifted, and paid users", () => {
    expect(
      resolveChatAccessPolicy({ isAdmin: false, planTier: "free", isGifted: false }, true),
    ).toEqual({ metered: false, reason: "crisis" });

    expect(
      resolveChatAccessPolicy({ isAdmin: false, planTier: "free", isGifted: true }, true),
    ).toEqual({ metered: false, reason: "crisis" });
  });

  it("preserves unrestricted access for existing paid users (Rule 4)", () => {
    expect(
      resolveChatAccessPolicy({ isAdmin: false, planTier: "companion", isGifted: false }, false),
    ).toEqual({ metered: false, reason: "existing_paid" });

    expect(
      resolveChatAccessPolicy({ isAdmin: false, planTier: "support_plus", isGifted: false }, false),
    ).toEqual({ metered: false, reason: "existing_paid" });
  });

  it("keeps existing free tier for ungifted users", () => {
    process.env.FREE_MONTHLY_MESSAGE_LIMIT = "60";

    expect(
      resolveChatAccessPolicy({ isAdmin: false, planTier: "free", isGifted: false }, false),
    ).toEqual({
      metered: true,
      limit: 60,
      errorCode: "chat_limit_reached",
      status: 403,
    });
  });
});
