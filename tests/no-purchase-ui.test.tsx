import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PricingContent from "@/app/components/PricingContent";
import AccountPage from "@/app/components/AccountPage";
import { chatErrorMessage } from "@/app/components/ChatInterface";
import { isCreditPacksEnabled } from "@/lib/feature-flags";

describe("no purchase UI renders for grieving users when ENABLE_CREDIT_PACKS=false", () => {
  const originalFlag = process.env.ENABLE_CREDIT_PACKS;

  afterEach(() => {
    if (originalFlag === undefined) delete process.env.ENABLE_CREDIT_PACKS;
    else process.env.ENABLE_CREDIT_PACKS = originalFlag;
  });

  it("feature flag defaults to false and only enables on exact 'true'", () => {
    delete process.env.ENABLE_CREDIT_PACKS;
    expect(isCreditPacksEnabled()).toBe(false);
    process.env.ENABLE_CREDIT_PACKS = "false";
    expect(isCreditPacksEnabled()).toBe(false);
    process.env.ENABLE_CREDIT_PACKS = "true";
    expect(isCreditPacksEnabled()).toBe(true);
  });

  it("renders gift-based /pricing with zero legacy credit packs when flag is off", () => {
    const html = renderToStaticMarkup(
      <PricingContent
        giftPriceDisplay="$39"
        clinicContactEmail="support@sharedleash.com"
        creditPacksEnabled={false}
      />,
    );

    expect(html).toContain("Shared Leash is a gift.");
    expect(html).toContain("The person grieving never pays.");
    expect(html).toContain("Crisis support is always free.");
    expect(html).toContain("AI companion");
    expect(html).toContain("/give");
    expect(html).toContain("/gift");

    // Legacy self-serve credit pack UI must not render
    expect(html).not.toContain("legacy-credit-packs");
    expect(html).not.toContain("/checkout?pack=");
    expect(html).not.toContain("Prepaid time packs");
    expect(html).not.toContain("Add 2 hours");
    expect(html).not.toContain("Add 5 hours");
    expect(html).not.toContain("Add 12 hours");
  });

  it("preserves legacy credit packs behind the feature flag when enabled", () => {
    const html = renderToStaticMarkup(
      <PricingContent
        giftPriceDisplay="$39"
        clinicContactEmail="support@sharedleash.com"
        creditPacksEnabled={true}
      />,
    );

    expect(html).toContain("legacy-credit-packs");
    expect(html).toContain("/checkout?pack=quiet-start");
  });

  it("renders AccountPage without purchase prompts or meters for gifted and free users", () => {
    const giftedHtml = renderToStaticMarkup(
      <AccountPage
        userName="Alex"
        email="alex@example.com"
        initialPlanTier="free"
        isGifted={true}
        giverDisplayName="Your friends at Oak Creek Vet"
        checkoutStatus={null}
        creditPacksEnabled={false}
      />,
    );

    expect(giftedHtml).toContain("Gifted access");
    expect(giftedHtml).toContain("Your friends at Oak Creek Vet");
    expect(giftedHtml).not.toContain("upgrade");
    expect(giftedHtml).not.toContain("/checkout");
    expect(giftedHtml).not.toContain("messages left");
  });

  it("chat limit and fair-use messages never mention price, charging, or buying", () => {
    const freeMsg = chatErrorMessage("chat_limit_reached").toLowerCase();
    const giftMsg = chatErrorMessage("fair_use_pause").toLowerCase();

    for (const msg of [freeMsg, giftMsg]) {
      expect(msg).not.toMatch(/pay|buy|price|pricing|upgrade|charge|credit|\$/);
    }
  });
});
