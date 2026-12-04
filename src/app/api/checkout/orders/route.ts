import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { nigerianStates } from "@/config/delivery";
import { checkoutRateLimits } from "@/config/checkout";
import { getProductBySlug } from "@/data/catalog";
import {
  calculateOrderTotals,
  CheckoutValidationError,
} from "@/lib/checkout-calculations";
import { validateContact, validateDelivery } from "@/lib/checkout-validation";
import { jsonError, jsonSuccess, parseJson } from "@/server/http";
import {
  checkoutRepository,
  OutOfStockError,
} from "@/server/order-repository";
import { getPaymentMode } from "@/server/paystack";
import { checkoutRateLimiter, getRateLimitIdentity } from "@/server/rate-limit";
import type { CheckoutLineInput } from "@/types/checkout";
import type { Product } from "@/types/catalog";

export const runtime = "nodejs";

type CreateOrderBody = {
  items?: CheckoutLineInput[];
  contact?: unknown;
  delivery?: unknown;
  idempotencyKey?: string;
};

function isCheckoutLine(value: unknown): value is CheckoutLineInput {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CheckoutLineInput>;
  return (
    typeof item.productSlug === "string" &&
    typeof item.quantity === "number" &&
    typeof item.size === "string" &&
    typeof item.color === "string" &&
    typeof item.fit === "string" &&
    (item.length === undefined || typeof item.length === "string")
  );
}

export async function POST(request: NextRequest) {
  const rateLimit = checkoutRateLimiter.consume(
    `orders:${getRateLimitIdentity(request)}`,
    checkoutRateLimits.orderCreation.requests,
    checkoutRateLimits.orderCreation.windowMs,
  );
  if (!rateLimit.allowed) {
    return jsonError(
      "Too many checkout attempts. Please wait a moment and try again.",
      429,
      "RATE_LIMITED",
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  let body: CreateOrderBody | null;
  try {
    body = parseJson<CreateOrderBody>(await request.json());
  } catch {
    return jsonError("The checkout details could not be read.", 400, "INVALID_JSON");
  }

  if (
    !body ||
    !Array.isArray(body.items) ||
    body.items.length > 30 ||
    !body.items.every(isCheckoutLine)
  ) {
    return jsonError(
      "Your bag could not be confirmed. Return to your bag and try again.",
      400,
      "INVALID_CART",
    );
  }

  const contactResult = validateContact(body.contact);
  if ("error" in contactResult) {
    return jsonError(contactResult.error, 400, "INVALID_CONTACT");
  }

  const deliveryResult = validateDelivery(body.delivery);
  if ("error" in deliveryResult) {
    return jsonError(deliveryResult.error, 400, "INVALID_DELIVERY");
  }
  if (!nigerianStates.includes(deliveryResult.delivery.state)) {
    return jsonError("Choose a Nigerian state or the FCT.", 400, "INVALID_DELIVERY");
  }

  const idempotencyKey =
    typeof body.idempotencyKey === "string" &&
    /^[\da-f-]{36}$/i.test(body.idempotencyKey)
      ? body.idempotencyKey
      : randomUUID();

  try {
    const catalogProducts = body.items
      .map((item) => getProductBySlug(item.productSlug))
      .filter((product): product is Product => product !== undefined);
    const totals = calculateOrderTotals(
      body.items,
      deliveryResult.delivery.state,
      catalogProducts,
    );
    const order = await checkoutRepository.createOrder({
      accessToken: randomBytes(32).toString("hex"),
      idempotencyKey,
      contact: contactResult.contact,
      delivery: deliveryResult.delivery,
      items: totals.items,
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      paymentChannel: getPaymentMode() === "mock" ? "mock" : "paystack",
    });

    return jsonSuccess({
      order: {
        orderNumber: order.orderNumber,
        reference: order.reference,
        status: order.status,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        expiresAt: order.expiresAt,
      },
      accessToken: order.accessToken,
      testMode: getPaymentMode() !== "paystack-live",
    }, 201);
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return jsonError(
        error.message,
        error.code === "OUT_OF_STOCK" ? 409 : 400,
        error.code,
      );
    }
    if (error instanceof OutOfStockError) {
      return jsonError(error.message, 409, "OUT_OF_STOCK");
    }
    console.error("[checkout] Could not create order.", error);
    return jsonError(
      "Your order could not be prepared. Please try again.",
      500,
      "ORDER_CREATE_FAILED",
    );
  }
}
