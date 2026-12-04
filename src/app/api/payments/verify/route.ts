import { NextRequest } from "next/server";
import {
  jsonError,
  jsonSuccess,
  parseJson,
  toPublicOrder,
} from "@/server/http";
import { sendOrderConfirmation } from "@/server/order-email";
import { checkoutRepository } from "@/server/order-repository";
import { settlePaymentAndNotify } from "@/server/payment-settlement";
import { getPaystackSecret } from "@/server/paystack";

export const runtime = "nodejs";

type VerifyBody = {
  reference?: string;
  accessToken?: string;
};

function paymentStatusMessage(status: string) {
  if (status === "out-of-stock") {
    return {
      code: "OUT_OF_STOCK",
      message:
        "A piece in your order is no longer available. Your payment could not be completed; please contact the atelier for assistance.",
      status: 409,
    };
  }
  if (status === "manual-refund-required") {
    return {
      code: "MANUAL_REFUND_REQUIRED",
      message:
        "Payment arrived after checkout expired and the item is no longer available. The atelier will arrange a refund.",
      status: 409,
    };
  }
  if (status === "expired") {
    return {
      code: "ORDER_EXPIRED",
      message: "This checkout session has expired. Return to your bag to begin again.",
      status: 410,
    };
  }
  if (status === "amount-mismatch") {
    return {
      code: "PAYMENT_MISMATCH",
      message: "The payment could not be matched to this order.",
      status: 409,
    };
  }
  return {
    code: "PAYMENT_NOT_CONFIRMED",
    message: "Payment has not been confirmed. Please try again or contact the atelier.",
    status: 409,
  };
}

export async function POST(request: NextRequest) {
  let body: VerifyBody | null;
  try {
    body = parseJson<VerifyBody>(await request.json());
  } catch {
    return jsonError("The payment response could not be read.", 400, "INVALID_JSON");
  }
  if (
    !body ||
    typeof body.reference !== "string" ||
    typeof body.accessToken !== "string"
  ) {
    return jsonError("This payment could not be verified.", 400, "INVALID_REFERENCE");
  }

  try {
    const order = await checkoutRepository.getOrderByReference(body.reference);
    if (!order || order.accessToken !== body.accessToken) {
      return jsonError("This order could not be found.", 404, "ORDER_NOT_FOUND");
    }
    if (order.status === "paid") {
      return jsonSuccess({ status: "paid", order: toPublicOrder(order) });
    }

    if (order.paymentChannel === "mock") {
      return jsonError("Use the mock payment screen to complete this order.", 400, "MOCK_PAYMENT_REQUIRED");
    }
    const secret = getPaystackSecret();
    if (!secret) {
      return jsonError("Payment verification is unavailable.", 503, "PAYMENT_NOT_CONFIGURED");
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(body.reference)}`,
      {
        headers: { Authorization: `Bearer ${secret}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      },
    );
    const result = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        reference?: string;
        amount?: number;
        currency?: string;
      };
    };
    if (!response.ok || !result.status || !result.data) {
      console.error("[payments] Paystack verification failed.", {
        status: response.status,
        message: result.message,
      });
      return jsonError("Payment verification is temporarily unavailable.", 502, "PAYMENT_VERIFICATION_FAILED");
    }
    if (
      result.data.reference !== order.reference ||
      result.data.currency !== "NGN" ||
      !Number.isSafeInteger(result.data.amount)
    ) {
      await checkoutRepository.markPaymentFailed(order.orderNumber);
      return jsonError("The payment details did not match this order.", 409, "PAYMENT_MISMATCH");
    }
    if (result.data.status !== "success") {
      await checkoutRepository.markPaymentFailed(order.orderNumber);
      return jsonError(
        "Payment was not completed. You may return to your bag and try again.",
        402,
        "PAYMENT_FAILED",
      );
    }

    const settled = await settlePaymentAndNotify(
      order.reference,
      result.data.amount!,
      checkoutRepository,
      sendOrderConfirmation,
    );
    if (settled.kind !== "paid") {
      const problem = paymentStatusMessage(settled.kind);
      return jsonError(problem.message, problem.status, problem.code);
    }
    return jsonSuccess({
      status: "paid",
      order: toPublicOrder(settled.order),
    });
  } catch (error) {
    console.error("[payments] Could not verify payment.", error);
    return jsonError("Payment verification is temporarily unavailable.", 502, "PAYMENT_VERIFICATION_FAILED");
  }
}
