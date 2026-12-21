import { describe, expect, it } from "vitest";
import {
  redeemGiftCode,
  type GiftCodeRecord,
  type GiftRedemptionStore,
} from "@/lib/gifts";

function createInMemoryStore(initial: GiftCodeRecord[]): {
  store: GiftRedemptionStore;
  users: Map<number, { isGifted: boolean; giverDisplayName: string | null }>;
  records: Map<string, GiftCodeRecord>;
} {
  const records = new Map(initial.map((r) => [r.code, { ...r }]));
  const users = new Map<number, { isGifted: boolean; giverDisplayName: string | null }>();

  const store: GiftRedemptionStore = {
    async findByCode(code) {
      const rec = records.get(code);
      return rec ? { ...rec } : null;
    },
    async claimAndLinkUser({ codeId, userId, giverDisplayName }) {
      for (const rec of records.values()) {
        if (rec.id === codeId) {
          if (rec.status !== "UNREDEEMED") return false;
          rec.status = "REDEEMED";
          rec.redeemedByUserId = userId;
          users.set(userId, { isGifted: true, giverDisplayName });
          return true;
        }
      }
      return false;
    },
  };

  return { store, users, records };
}

describe("gift code redemption", () => {
  it("redeems a valid unredeemed code and links it to the user", async () => {
    const { store, users, records } = createInMemoryStore([
      {
        id: 1,
        code: "K7M9P2WX",
        giverDisplayName: "Your friends at Oak Creek Vet",
        giverNote: "Thinking of you.",
        status: "UNREDEEMED",
        redeemedByUserId: null,
      },
    ]);

    const res = await redeemGiftCode("k7m9-p2wx", 42, store);
    expect(res).toEqual({
      outcome: "redeemed",
      giverDisplayName: "Your friends at Oak Creek Vet",
      giverNote: "Thinking of you.",
    });
    expect(records.get("K7M9P2WX")?.status).toBe("REDEEMED");
    expect(records.get("K7M9P2WX")?.redeemedByUserId).toBe(42);
    expect(users.get(42)).toEqual({
      isGifted: true,
      giverDisplayName: "Your friends at Oak Creek Vet",
    });
  });

  it("is idempotent when the same user redeems their already-used code", async () => {
    const { store } = createInMemoryStore([
      {
        id: 1,
        code: "K7M9P2WX",
        giverDisplayName: "Sarah",
        giverNote: null,
        status: "REDEEMED",
        redeemedByUserId: 42,
      },
    ]);

    const res = await redeemGiftCode("K7M9-P2WX", 42, store);
    expect(res).toEqual({
      outcome: "already_redeemed_by_user",
      giverDisplayName: "Sarah",
      giverNote: null,
    });
  });

  it("returns already_redeemed without exposing who redeemed it for a different user", async () => {
    const { store } = createInMemoryStore([
      {
        id: 1,
        code: "K7M9P2WX",
        giverDisplayName: "Sarah",
        giverNote: "Private note",
        status: "REDEEMED",
        redeemedByUserId: 42,
      },
    ]);

    const res = await redeemGiftCode("K7M9-P2WX", 99, store);
    expect(res).toEqual({ outcome: "already_redeemed" });
    expect("giverNote" in res).toBe(false);
    expect("redeemedByUserId" in res).toBe(false);
  });

  it("rejects void codes cleanly", async () => {
    const { store } = createInMemoryStore([
      {
        id: 2,
        code: "V3N8Q4TR",
        giverDisplayName: "Clinic",
        giverNote: null,
        status: "VOID",
        redeemedByUserId: null,
      },
    ]);

    const res = await redeemGiftCode("V3N8-Q4TR", 42, store);
    expect(res).toEqual({ outcome: "void" });
  });

  it("returns invalid for malformed or non-existent codes", async () => {
    const { store } = createInMemoryStore([]);

    expect(await redeemGiftCode("NOT-VALID!", 42, store)).toEqual({ outcome: "invalid" });
    expect(await redeemGiftCode("K7M9-P2WX", 42, store)).toEqual({ outcome: "invalid" });
  });

  it("handles concurrent redemption attempts without double-redemption", async () => {
    const { store } = createInMemoryStore([
      {
        id: 1,
        code: "K7M9P2WX",
        giverDisplayName: "Your friends at Pine Vet",
        giverNote: null,
        status: "UNREDEEMED",
        redeemedByUserId: null,
      },
    ]);

    const [a, b] = await Promise.all([
      redeemGiftCode("K7M9P2WX", 10, store),
      redeemGiftCode("K7M9P2WX", 20, store),
    ]);

    const outcomes = [a.outcome, b.outcome].sort();
    expect(outcomes).toEqual(["already_redeemed", "redeemed"]);
  });
});
