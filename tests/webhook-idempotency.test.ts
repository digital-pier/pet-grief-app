import { describe, expect, it, vi } from "vitest";
import {
  fulfillIndividualGiftCheckout,
  type GiftFulfillmentMailer,
  type GiftFulfillmentStore,
  type IndividualGiftCheckoutPayload,
} from "@/lib/gifts";

function createInMemoryFulfillmentStore() {
  const packsBySession = new Map<string, { id: number; code: string }>();
  const codes = new Set<string>();
  let nextId = 1;

  const store: GiftFulfillmentStore = {
    async findPackByStripeSessionId(sessionId) {
      return packsBySession.get(sessionId) ?? null;
    },
    async findExistingCodes(candidates) {
      return candidates.filter((c) => codes.has(c));
    },
    async createIndividualGift(args) {
      if (packsBySession.has(args.stripeSessionId)) {
        return "duplicate";
      }
      const id = nextId++;
      packsBySession.set(args.stripeSessionId, { id, code: args.code });
      codes.add(args.code);
      return { packId: id, code: args.code };
    },
  };

  return { store, packsBySession, codes };
}

function createMockMailer(): GiftFulfillmentMailer & {
  sendGiftRecipientEmail: ReturnType<typeof vi.fn>;
  sendGiftBuyerConfirmationEmail: ReturnType<typeof vi.fn>;
} {
  return {
    sendGiftRecipientEmail: vi.fn(async () => {}),
    sendGiftBuyerConfirmationEmail: vi.fn(async () => {}),
  };
}

describe("Stripe gift webhook fulfillment & idempotency", () => {
  const paidEmailSession: IndividualGiftCheckoutPayload = {
    id: "cs_test_gift_123",
    mode: "payment",
    payment_status: "paid",
    metadata: {
      kind: "individual_gift",
      buyerName: "Jamie",
      buyerEmail: "jamie@example.com",
      giverDisplayName: "Jamie",
      giverNote: "Holding you close.",
      deliveryMethod: "email",
      recipientEmail: "alex@example.com",
    },
  };

  it("creates one GiftPack + GiftCode and sends emails once, even when webhook replays", async () => {
    const { store, packsBySession, codes } = createInMemoryFulfillmentStore();
    const mailer = createMockMailer();

    const first = await fulfillIndividualGiftCheckout(
      paidEmailSession,
      store,
      mailer,
      "https://www.sharedleash.com",
      () => "K7M9P2WX",
    );
    expect(first).toEqual({
      handled: true,
      duplicate: false,
      packId: 1,
      code: "K7M9P2WX",
    });

    // Replay the exact same Stripe webhook event
    const second = await fulfillIndividualGiftCheckout(
      paidEmailSession,
      store,
      mailer,
      "https://www.sharedleash.com",
      () => "ZZZZZZZZ",
    );
    expect(second).toEqual({
      handled: true,
      duplicate: true,
      packId: 1,
      code: "K7M9P2WX",
    });

    expect(packsBySession.size).toBe(1);
    expect(codes.size).toBe(1);
    expect(mailer.sendGiftRecipientEmail).toHaveBeenCalledTimes(1);
    expect(mailer.sendGiftBuyerConfirmationEmail).toHaveBeenCalledTimes(1);
  });

  it("never creates a code before payment succeeds", async () => {
    const { store, packsBySession } = createInMemoryFulfillmentStore();
    const mailer = createMockMailer();

    const result = await fulfillIndividualGiftCheckout(
      { ...paidEmailSession, payment_status: "unpaid" },
      store,
      mailer,
      "https://www.sharedleash.com",
    );

    expect(result).toEqual({ handled: false, reason: "unpaid" });
    expect(packsBySession.size).toBe(0);
    expect(mailer.sendGiftRecipientEmail).not.toHaveBeenCalled();
    expect(mailer.sendGiftBuyerConfirmationEmail).not.toHaveBeenCalled();
  });

  it("for link delivery, emails only the buyer with the shareable link", async () => {
    const { store } = createInMemoryFulfillmentStore();
    const mailer = createMockMailer();

    const result = await fulfillIndividualGiftCheckout(
      {
        ...paidEmailSession,
        id: "cs_test_link_456",
        metadata: {
          ...paidEmailSession.metadata,
          deliveryMethod: "link",
          recipientEmail: "",
        },
      },
      store,
      mailer,
      "https://www.sharedleash.com",
      () => "M4N6P8QR",
    );

    expect(result).toEqual({
      handled: true,
      duplicate: false,
      packId: 1,
      code: "M4N6P8QR",
    });
    expect(mailer.sendGiftRecipientEmail).not.toHaveBeenCalled();
    expect(mailer.sendGiftBuyerConfirmationEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        buyerEmail: "jamie@example.com",
        deliveryMethod: "link",
        redeemUrl: "https://www.sharedleash.com/gift/M4N6P8QR",
        formattedCode: "M4N6-P8QR",
      }),
    );
  });

  it("ignores non-gift checkout sessions cleanly", async () => {
    const { store } = createInMemoryFulfillmentStore();
    const mailer = createMockMailer();

    const result = await fulfillIndividualGiftCheckout(
      { id: "cs_test_sub", mode: "subscription", payment_status: "paid", metadata: {} },
      store,
      mailer,
      "https://www.sharedleash.com",
    );

    expect(result).toEqual({ handled: false, reason: "not_gift" });
  });
});
