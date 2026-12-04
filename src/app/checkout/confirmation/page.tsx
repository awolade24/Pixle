import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutConfirmation } from "@/components/checkout/confirmation";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default function CheckoutConfirmationPage() {
  return (
    <Suspense
      fallback={<section className="min-h-[45vh] animate-pulse bg-pearl" aria-label="Verifying payment" />}
    >
      <CheckoutConfirmation />
    </Suspense>
  );
}
