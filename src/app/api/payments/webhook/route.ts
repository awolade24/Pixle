import { NextRequest } from "next/server";
import { jsonError, jsonSuccess } from "@/server/http";
import { sendOrderConfirmation } from "@/server/order-email";
import { checkoutRepository } from "@/server/order-repository";
import {
  getPaystackSecret,
  verifyPaystackTransaction,
} from "@/server/paystack";
import { processPaystackWebhook } from "@/server/paystack-webhook";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = getPaystackSecret();
  if (!secret) {
    return jsonError("Payment webhook is not configured.", 503, "WEBHOOK_NOT_CONFIGURED");
  }
  const signature = request.headers.get("x-paystack-signature") ?? "";
  const rawBody = await request.text();
  try {
    const result = await processPaystackWebhook(
      rawBody,
      signature,
      secret,
      checkoutRepository,
      (reference) => verifyPaystackTransaction(reference, secret),
      sendOrderConfirmation,
    );
    if (result.body.error) {
      return jsonError(
        result.body.error.message,
        result.status,
        result.body.error.code,
      );
    }
    return jsonSuccess(
      {
        received: result.body.received,
        ignored: result.body.ignored,
        status: result.body.status,
      },
      result.status,
    );
  } catch (error) {
    console.error("[payments] Could not process Paystack webhook.", error);
    return jsonError("The payment event could not be processed.", 500, "WEBHOOK_PROCESSING_FAILED");
  }
}
