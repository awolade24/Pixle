import type { Metadata } from "next";
import { Suspense } from "react";
import { MockPayment } from "@/components/checkout/mock-payment";

export const metadata: Metadata = {
  title: "Test payment",
  robots: { index: false, follow: false },
};

export default function MockPaymentPage() {
  return (
    <Suspense
      fallback={<section className="min-h-72 animate-pulse bg-pearl" aria-label="Loading test payment" />}
    >
      <MockPayment />
    </Suspense>
  );
}
