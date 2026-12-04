import { NextRequest } from "next/server";
import { checkoutRateLimits } from "@/config/checkout";
import { nairaToKobo } from "@/lib/currency";
import { jsonError, jsonSuccess, parseJson } from "@/server/http";
import { checkoutRepository } from "@/server/order-repository";
import {
  getPaystackSecret,
  getPaymentMode,
  isSafePaystackAuthorizationUrl,
} from "@/server/paystack";
import { checkoutRateLimiter, getRateLimitIdentity } from "@/server/rate-limit";

export const runtime = "nodejs";

type InitializeBody = { orderNumber?: string; accessToken?: string };

export async function POST(request: NextRequest) {
  const rateLimit = checkoutRateLimiter.consume(
    `payment-initialize:${getRateLimitIdentity(request)}`,
    checkoutRateLimits.paymentInitialization.requests,
    checkoutRateLimits.paymentInitialization.windowMs,
  );
  if (!rateLimit.allowed) {
    return jsonError(
      "Too many payment attempts. Please wait a moment and try again.",
      429,
      "RATE_LIMITED",
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  let body: InitializeBody | null;
  let paymentInitialized = false;
  try {
    body = parseJson<InitializeBody>(await request.json());
  } catch {
    return jsonError("The payment request could not be read.", 400, "INVALID_JSON");
  }
  if (
    !body ||
    typeof body.orderNumber !== "string" ||
    typeof body.accessToken !== "string"
  ) {
    return jsonError("This order could not be confirmed.", 400, "INVALID_ORDER");
  }

  try {
    const order = await checkoutRepository.getOrder(body.orderNumber);
    if (!order || order.accessToken !== body.accessToken) {
      return jsonError("This order could not be found.", 404, "ORDER_NOT_FOUND");
    }
    if (order.status === "expired" || Date.parse(order.expiresAt) <= Date.now()) {
      await checkoutRepository.markPaymentFailed(order.orderNumber);
      return jsonError(
        "This checkout session has expired. Return to your bag to begin again.",
        410,
        "ORDER_EXPIRED",
      );
    }
    if (order.status !== "pending") {
      return jsonError("This order is no longer awaiting payment.", 409, "ORDER_NOT_PENDING");
    }

    const mode = getPaymentMode();
    if (mode === "mock") {
      return jsonSuccess({ mode, orderNumber: order.orderNumber });
    }

    const secret = getPaystackSecret();
    if (!secret) {
      return jsonError("Payment is not configured.", 503, "PAYMENT_NOT_CONFIGURED");
    }

    const claim = await checkoutRepository.claimPaymentInitialization(
      order.orderNumber,
    );
    if (claim.kind === "already-initialized") {
      return jsonSuccess({
        mode,
        authorizationUrl: claim.authorizationUrl,
        orderNumber: order.orderNumber,
      });
    }
    if (claim.kind === "in-progress") {
      return jsonError(
        "Secure payment is already being prepared. Please wait a moment.",
        409,
        "PAYMENT_INITIALIZATION_IN_PROGRESS",
      );
    }
    if (claim.kind !== "claimed") {
      return jsonError("This order is no longer awaiting payment.", 409, "ORDER_NOT_PENDING");
    }

    try {
    const configuredSiteUrl = process.env.SITE_URL;
    if (!configuredSiteUrl && process.env.NODE_ENV === "production") {
      return jsonError(
        "Payment return URL is not configured.",
        503,
        "SITE_URL_NOT_CONFIGURED",
      );
    }
    const siteUrl = new URL(configuredSiteUrl ?? request.nextUrl.origin);
    if (
      !["http:", "https:"].includes(siteUrl.protocol) ||
      siteUrl.username ||
      siteUrl.password ||
      (process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:")
    ) {
      return jsonError(
        "Payment return URL is not configured correctly.",
        503,
        "SITE_URL_INVALID",
      );
    }
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: order.contact.email,
        amount: nairaToKobo(order.total),
        currency: "NGN",
        reference: order.reference,
        callback_url: new URL("/checkout/confirmation", siteUrl).toString(),
        metadata: { order_number: order.orderNumber },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const result = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string };
    };
    if (
      !response.ok ||
      !result.status ||
      !isSafePaystackAuthorizationUrl(result.data?.authorization_url)
    ) {
      console.error("[payments] Paystack initialization failed.", {
        status: response.status,
        message: result.message,
      });
      return jsonError(
        "Secure payment could not be opened. Please try again.",
        502,
        "PAYMENT_INITIALIZATION_FAILED",
      );
    }

    const savedOrder = await checkoutRepository.setAuthorizationUrl(
      order.orderNumber,
      result.data.authorization_url,
    );
    if (!savedOrder?.authorizationUrl) {
      return jsonError(
        "Secure payment could not be saved. Please try again.",
        409,
        "PAYMENT_INITIALIZATION_FAILED",
      );
    }
    paymentInitialized = true;
    return jsonSuccess({
      mode,
      authorizationUrl: result.data.authorization_url,
      orderNumber: order.orderNumber,
    });
    } finally {
      if (!paymentInitialized) {
        await checkoutRepository.releasePaymentInitialization(order.orderNumber);
      }
    }
  } catch (error) {
    console.error("[payments] Could not initialize payment.", error);
    return jsonError(
      "Secure payment is temporarily unavailable. Please try again.",
      502,
      "PAYMENT_INITIALIZATION_FAILED",
    );
  }
}
