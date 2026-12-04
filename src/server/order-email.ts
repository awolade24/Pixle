import type { OrderRecord } from "@/types/checkout";

export async function sendOrderConfirmation(order: OrderRecord) {
  const siteUrl = new URL(process.env.SITE_URL ?? "http://localhost:3000");
  const confirmationUrl = new URL("/checkout/confirmation", siteUrl);
  confirmationUrl.searchParams.set("order", order.orderNumber);
  confirmationUrl.hash = new URLSearchParams({
    accessToken: order.accessToken,
  }).toString();
  console.info(
    `[Pixzle Couture email mock] Confirmation prepared for ${order.orderNumber}: ${confirmationUrl.toString()}. Replace this transport with a verified email provider before launch.`,
  );
}
