export function isCreditPacksEnabled(): boolean {
  return process.env.ENABLE_CREDIT_PACKS === "true";
}

export function isAdminApprovalRequired(): boolean {
  return process.env.REQUIRE_ADMIN_APPROVAL !== "false";
}

export function getGiftPriceCents(): number {
  const raw = parseInt(process.env.GIFT_PRICE_CENTS ?? "", 10);
  return Number.isFinite(raw) && raw >= 100 ? raw : 3900;
}

export function formatUsdFromCents(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

export function getClinicContactEmail(): string {
  return process.env.CLINIC_CONTACT_EMAIL?.trim() || "support@sharedleash.com";
}
