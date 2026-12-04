import { NextRequest } from "next/server";
import { jsonError, jsonSuccess, toPublicOrder } from "@/server/http";
import { checkoutRepository } from "@/server/order-repository";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const token = request.headers.get("x-order-access-token");
  const { orderNumber } = await context.params;
  if (!token) {
    return jsonError("This order could not be found.", 404, "ORDER_NOT_FOUND");
  }
  try {
    const order = await checkoutRepository.getOrder(orderNumber);
    if (!order || order.accessToken !== token || order.status !== "paid") {
      return jsonError("This order could not be found.", 404, "ORDER_NOT_FOUND");
    }
    return jsonSuccess({ order: toPublicOrder(order) });
  } catch (error) {
    console.error("[orders] Could not retrieve confirmation.", error);
    return jsonError("Order details are temporarily unavailable.", 500, "ORDER_READ_FAILED");
  }
}
