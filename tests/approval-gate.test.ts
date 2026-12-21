import { afterEach, describe, expect, it } from "vitest";
import { isAdminApprovalRequired } from "@/lib/feature-flags";
import { checkCrossInstanceBurstCap, isUserApprovedForChat } from "@/lib/fair-use";

describe("admin approval gate", () => {
  const originalApproval = process.env.REQUIRE_ADMIN_APPROVAL;
  const originalBurst = process.env.CHAT_BURST_LIMIT_15M;
  const originalCrisisCap = process.env.CRISIS_DAILY_SAFETY_CAP;

  afterEach(() => {
    if (originalApproval === undefined) delete process.env.REQUIRE_ADMIN_APPROVAL;
    else process.env.REQUIRE_ADMIN_APPROVAL = originalApproval;

    if (originalBurst === undefined) delete process.env.CHAT_BURST_LIMIT_15M;
    else process.env.CHAT_BURST_LIMIT_15M = originalBurst;

    if (originalCrisisCap === undefined) delete process.env.CRISIS_DAILY_SAFETY_CAP;
    else process.env.CRISIS_DAILY_SAFETY_CAP = originalCrisisCap;
  });

  it("defaults REQUIRE_ADMIN_APPROVAL to true unless explicitly set to 'false'", () => {
    delete process.env.REQUIRE_ADMIN_APPROVAL;
    expect(isAdminApprovalRequired()).toBe(true);
    process.env.REQUIRE_ADMIN_APPROVAL = "true";
    expect(isAdminApprovalRequired()).toBe(true);
    process.env.REQUIRE_ADMIN_APPROVAL = "false";
    expect(isAdminApprovalRequired()).toBe(false);
  });

  it("blocks unapproved non-admins when approval is required, allows admins and approved users", () => {
    expect(isUserApprovedForChat({ isAdmin: false, approvedAt: null }, true)).toBe(false);
    expect(isUserApprovedForChat({ isAdmin: true, approvedAt: null }, true)).toBe(true);
    expect(isUserApprovedForChat({ isAdmin: false, approvedAt: new Date() }, true)).toBe(true);
    expect(isUserApprovedForChat({ isAdmin: false, approvedAt: null }, false)).toBe(true);
  });

  it("enforces cross-instance 15m burst cap and daily crisis safety cap", () => {
    delete process.env.CHAT_BURST_LIMIT_15M;
    delete process.env.CRISIS_DAILY_SAFETY_CAP;

    expect(
      checkCrossInstanceBurstCap({
        recent15mCount: 19,
        recent24hCount: 19,
        isAdmin: false,
        isCrisis: false,
      }),
    ).toEqual({ allowed: true });

    expect(
      checkCrossInstanceBurstCap({
        recent15mCount: 20,
        recent24hCount: 20,
        isAdmin: false,
        isCrisis: false,
      }),
    ).toEqual({ allowed: false, errorCode: "rate_limited", status: 429 });

    // Real crisis user under daily safety cap stays allowed
    expect(
      checkCrossInstanceBurstCap({
        recent15mCount: 5,
        recent24hCount: 30,
        isAdmin: false,
        isCrisis: true,
      }),
    ).toEqual({ allowed: true });

    // Scripted crisis loop hitting 60 messages/24h is stopped
    expect(
      checkCrossInstanceBurstCap({
        recent15mCount: 5,
        recent24hCount: 60,
        isAdmin: false,
        isCrisis: true,
      }),
    ).toEqual({ allowed: false, errorCode: "rate_limited", status: 429 });

    // Admins exempt
    expect(
      checkCrossInstanceBurstCap({
        recent15mCount: 100,
        recent24hCount: 500,
        isAdmin: true,
        isCrisis: true,
      }),
    ).toEqual({ allowed: true });
  });
});
