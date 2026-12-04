import { jsonError, jsonSuccess } from "@/server/http";
import { getPaymentMode } from "@/server/paystack";

export const runtime = "nodejs";

export async function GET() {
  try {
    return jsonSuccess({ testMode: getPaymentMode() !== "paystack-live" });
  } catch (error) {
    console.error("[payments] Payment mode is misconfigured.", error);
    return jsonError(
      "Payment configuration needs attention before checkout.",
      500,
      "PAYMENT_CONFIGURATION_INVALID",
    );
  }
}
