import { createHmac, timingSafeEqual } from "node:crypto";
import { isDemoMode } from "@/server/demo-mode";

export type PaymentMode = "mock" | "paystack-test" | "paystack-live";

export function getPaymentMode(): PaymentMode {
  if (isDemoMode()) return "mock";
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return "mock";
  if (secret.startsWith("sk_test_")) return "paystack-test";
  if (secret.startsWith("sk_live_")) {
    if (process.env.NODE_ENV !== "production") {
      throw new Error("Live Paystack keys cannot be used outside production.");
    }
    return "paystack-live";
  }
  throw new Error(
    "PAYSTACK_SECRET_KEY must be a Paystack test or live secret key.",
  );
}

export function getPaystackSecret() {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return null;
  getPaymentMode();
  return secret;
}

export function isTestMode() {
  return getPaymentMode() !== "paystack-live";
}

export function verifyPaystackSignature(
  payload: string | Buffer,
  signature: string,
  secret: string,
) {
  if (!/^[\da-f]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret)
    .update(payload)
    .digest();
  const provided = Buffer.from(signature, "hex");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export function isSafePaystackAuthorizationUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "checkout.paystack.com"
    );
  } catch {
    return false;
  }
}

  export type PaystackVerification = {
    reference: string;
    status: string;
    amount: number;
    currency: string;
  };

  export async function verifyPaystackTransaction(
    reference: string,
    secret: string,
  ): Promise<PaystackVerification> {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      },
    );
    const result = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: Partial<PaystackVerification>;
    };
    if (!response.ok || !result.status || !result.data) {
      throw new Error(
        `Paystack transaction verification failed: ${result.message ?? response.status}`,
      );
    }
    const { reference: verifiedReference, status, amount, currency } = result.data;
    if (
      typeof verifiedReference !== "string" ||
      typeof status !== "string" ||
      !Number.isSafeInteger(amount) ||
      typeof currency !== "string"
    ) {
      throw new Error("Paystack returned incomplete verification details.");
    }
    return {
      reference: verifiedReference,
      status,
      amount: amount!,
      currency,
    };
  }
