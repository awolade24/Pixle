import type { CheckoutRepository, PaymentResult } from "@/server/order-repository";
import type { OrderRecord } from "@/types/checkout";

export async function settlePaymentAndNotify(
  reference: string,
  amountKobo: number,
  repository: CheckoutRepository,
  sendConfirmation: (order: OrderRecord) => Promise<void>,
): Promise<PaymentResult> {
  const result = await repository.markPaid(reference, amountKobo);
  if (result.kind === "manual-refund-required") {
    console.error(
      "[payments] Verified late payment cannot be fulfilled; manual refund required.",
      { orderNumber: result.order.orderNumber, reference },
    );
    return result;
  }
  if (result.kind !== "paid") return result;

  const claimed = await repository.claimConfirmation(result.order.orderNumber);
  if (!claimed) return result;

  try {
    await sendConfirmation(claimed);
    await repository.markConfirmationSent(claimed.orderNumber);
  } catch (error) {
    await repository.releaseConfirmationClaim(claimed.orderNumber);
    throw error;
  }
  return result;
}
