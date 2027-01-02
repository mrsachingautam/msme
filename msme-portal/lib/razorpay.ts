import Razorpay from "razorpay";

export const RAZORPAY_STAGE_AMOUNTS = {
  nomination_499: 49900,
  kit_3499: 349900,
} as const;

export type RazorpayStage = keyof typeof RAZORPAY_STAGE_AMOUNTS;

export function isRazorpayStage(value: unknown): value is RazorpayStage {
  return value === "nomination_499" || value === "kit_3499";
}

export function isNominationId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) return null;

  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
}
