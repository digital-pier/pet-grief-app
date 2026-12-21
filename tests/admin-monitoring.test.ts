import { describe, expect, it } from "vitest";
import { ACTIVITY_THROTTLE_MS, shouldTouchActivity } from "@/lib/activity";
import { calculateCacheHitRate, estimateChatCostUsd, formatUsd } from "@/lib/ai-cost";

describe("user activity throttling", () => {
  it("touches immediately when lastActiveAt is null or undefined", () => {
    expect(shouldTouchActivity(null)).toBe(true);
    expect(shouldTouchActivity(undefined)).toBe(true);
  });

  it("skips writes within the 5-minute throttle window and allows writes after", () => {
    const now = new Date("2026-12-21T12:00:00Z");
    const recent = new Date(now.getTime() - (ACTIVITY_THROTTLE_MS - 1_000));
    const stale = new Date(now.getTime() - ACTIVITY_THROTTLE_MS);

    expect(shouldTouchActivity(recent, now)).toBe(false);
    expect(shouldTouchActivity(stale, now)).toBe(true);
  });
});

describe("AI cost estimation and cache hit rate", () => {
  it("estimates Claude Sonnet token cost accurately across input, output, and cache tokens", () => {
    const cost = estimateChatCostUsd({
      model: "claude-sonnet-4-6",
      inputTokens: 1_000_000, // $3.00
      outputTokens: 1_000_000, // $15.00
      cacheCreationTokens: 1_000_000, // $3.75
      cacheReadTokens: 1_000_000, // $0.30
    });
    expect(cost).toBeCloseTo(22.05, 6);
  });

  it("calculates cache hit rate and formats small USD values clearly", () => {
    expect(calculateCacheHitRate(0, 0)).toBe(0);
    expect(calculateCacheHitRate(200, 800)).toBeCloseTo(80, 6);
    expect(formatUsd(0)).toBe("$0.00");
    expect(formatUsd(0.0042)).toBe("$0.0042");
    expect(formatUsd(12.345)).toBe("$12.35");
  });
});
