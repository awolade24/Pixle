import type { CheckoutRepository } from "@/server/order-repository";
import { settlePaymentAndNotify } from "@/server/payment-settlement";
import { verifyPaystackSignature } from "@/server/paystack";
import type { PaystackVerification } from "@/server/paystack";
import type { OrderRecord } from "@/types/checkout";

type PaystackEvent = {
  event?: string;
  data?: {
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
  };
};

export type WebhookResult = {
  status: number;
  body: {
    received?: boolean;
    ignored?: boolean;
    status?: string;
    error?: { code: string; message: string };
  };
};

function failure(status: number, code: string, message: string): WebhookResult {
  return { status, body: { error: { code, message } } };
}

export async function processPaystackWebhook(
  rawBody: string,
  signature: string,
  secret: string,
  repository: CheckoutRepository,
  verifyTransaction: (reference: string) => Promise<PaystackVerification>,
  sendConfirmation: (order: OrderRecord) => Promise<void>,
): Promise<WebhookResult> {
  if (!verifyPaystackSignature(rawBody, signature, secret)) {
    return failure(401, "INVALID_SIGNATURE", "The payment signature is not valid.");
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return failure(400, "INVALID_EVENT", "The payment event could not be read.");
  }

  if (event.event !== "charge.success" || !event.data) {
    return { status: 200, body: { received: true, ignored: true } };
  }
  const { reference, amount, currency, status } = event.data;
  if (
    typeof reference !== "string" ||
    status !== "success" ||
    currency !== "NGN" ||
    !Number.isSafeInteger(amount)
  ) {
    return failure(400, "INVALID_EVENT", "The payment event details are incomplete.");
  }

  const order = await repository.getOrderByReference(reference);
  if (!order || order.paymentChannel !== "paystack") {
    return failure(404, "ORDER_NOT_FOUND", "The order reference was not found.");
  }
  const verified = await verifyTransaction(reference);
  if (
    verified.reference !== order.reference ||
    verified.status !== "success" ||
    verified.currency !== "NGN" ||
    verified.amount !== amount
  ) {
    return failure(
      409,
      "PAYMENT_MISMATCH",
      "The verified payment details did not match the order event.",
    );
  }
  const result = await settlePaymentAndNotify(
    reference,
    verified.amount,
    repository,
    sendConfirmation,
  );
  if (result.kind === "paid") {
    return { status: 200, body: { received: true, status: "paid" } };
  }
  if (result.kind === "not-found") {
    return failure(404, "ORDER_NOT_FOUND", "The order reference was not found.");
  }
  if (result.kind === "out-of-stock") {
    return failure(409, "OUT_OF_STOCK", "The order could not be fulfilled because stock changed.");
  }
  if (result.kind === "amount-mismatch") {
    return failure(409, "PAYMENT_MISMATCH", "The payment amount did not match the order.");
  }
  if (result.kind === "manual-refund-required") {
    return failure(
      409,
      "MANUAL_REFUND_REQUIRED",
      "Payment arrived after checkout expired and the item is no longer available. The atelier will arrange a refund.",
    );
  }
  return failure(409, "ORDER_NOT_PENDING", "The order is no longer eligible for payment.");
}
