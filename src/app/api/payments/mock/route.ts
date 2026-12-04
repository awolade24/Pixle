import { NextRequest } from "next/server";
import { nairaToKobo } from "@/lib/currency";
import {
  jsonError,
  jsonSuccess,
  parseJson,
  toPublicOrder,
} from "@/server/http";
import { sendOrderConfirmation } from "@/server/order-email";
import { checkoutRepository } from "@/server/order-repository";
import { settlePaymentAndNotify } from "@/server/payment-settlement";
import { getPaymentMode } from "@/server/paystack";

export const runtime = "nodejs";

type MockBody = {
  orderNumber?: string;
  accessToken?: string;
  outcome?: "success" | "failure" | "cancel";
};

export async function POST(request: NextRequest) {
  if (getPaymentMode() !== "mock") {
    return jsonError("Mock payments are not enabled.", 404, "MOCK_PAYMENT_DISABLED");
  }
  let body: MockBody | null;
  try {
    body = parseJson<MockBody>(await request.json());
  } catch {
    return jsonError("The payment choice could not be read.", 400, "INVALID_JSON");
  }
  if (
    !body ||
    typeof body.orderNumber !== "string" ||
    typeof body.accessToken !== "string" ||
    !["success", "failure", "cancel"].includes(body.outcome ?? "")
  ) {
    return jsonError("Choose a valid test payment outcome.", 400, "INVALID_OUTCOME");
  }

  try {
    const order = await checkoutRepository.getOrder(body.orderNumber);
    if (!order || order.accessToken !== body.accessToken) {
      return jsonError("This order could not be found.", 404, "ORDER_NOT_FOUND");
    }
    if (order.status === "paid") {
      return jsonSuccess({ status: "paid", order: toPublicOrder(order) });
    }
    if (order.status !== "pending") {
      return jsonError("This order is no longer awaiting payment.", 409, "ORDER_NOT_PENDING");
    }

    if (body.outcome !== "success") {
      const status = body.outcome === "cancel" ? "cancelled" : "failed";
      const updated = await checkoutRepository.markPaymentFailed(
        order.orderNumber,
        status,
      );
      return jsonSuccess({
        status: updated?.status ?? status,
        message:
          status === "cancelled"
            ? "Payment was cancelled. Your bag is still here when you are ready."
            : "The test payment did not go through. You may try again.",
      });
    }

    const result = await settlePaymentAndNotify(
      order.reference,
      nairaToKobo(order.total),
      checkoutRepository,
      sendOrderConfirmation,
    );
    if (result.kind !== "paid") {
      if (result.kind === "manual-refund-required") {
        return jsonError(
          "Payment arrived after checkout expired and the item is no longer available. The atelier will arrange a refund.",
          409,
          "MANUAL_REFUND_REQUIRED",
        );
      }
      return jsonError(
        result.kind === "out-of-stock"
          ? "A piece in your order is no longer available. Return to your bag."
          : "This checkout session could not be completed. Return to your bag to begin again.",
        result.kind === "out-of-stock" ? 409 : 410,
        result.kind === "out-of-stock" ? "OUT_OF_STOCK" : "ORDER_EXPIRED",
      );
    }
    return jsonSuccess({
      status: "paid",
      order: toPublicOrder(result.order),
    });
  } catch (error) {
    console.error("[payments] Mock payment could not be settled.", error);
    return jsonError("The test payment could not be completed.", 500, "MOCK_PAYMENT_FAILED");
  }
}
