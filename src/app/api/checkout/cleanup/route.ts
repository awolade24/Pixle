import { jsonError, jsonSuccess } from "@/server/http";
import { checkoutRepository } from "@/server/order-repository";

export const runtime = "nodejs";

async function cleanup(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return jsonError("Order cleanup is not configured.", 503, "CLEANUP_NOT_CONFIGURED");
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return jsonError("This operation is not authorised.", 401, "UNAUTHORISED");
  }

  try {
    const expired = await checkoutRepository.expirePendingOrders();
    return jsonSuccess({ expired });
  } catch (error) {
    console.error("[checkout] Expired-order cleanup failed.", error);
    return jsonError("Expired orders could not be cleaned up.", 500, "CLEANUP_FAILED");
  }
}

export const GET = cleanup;
export const POST = cleanup;
