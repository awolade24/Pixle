import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Pixzle Couture order securely.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <section className="bg-pearl px-6 pb-8 pt-16 md:px-10 md:pb-10 md:pt-20">
        <div className="mx-auto max-w-[1200px]">
          <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
            Pixzle Couture / Secure checkout
          </p>
          <h1 className="mt-4 font-display text-5xl tracking-[-0.04em] md:text-7xl">
            Considered, to the last detail.
          </h1>
        </div>
      </section>
      <CheckoutFlow />
    </>
  );
}
