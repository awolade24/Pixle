import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Pixzle Couture storefront preview.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        description="The principles for using this storefront and placing an order."
        eyebrow="House information / Terms"
        title="The terms, plainly stated."
      />
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[900px] space-y-9 text-sm font-light leading-7 text-charcoal">
          <p className="text-xs text-charcoal">Preview terms / Review with qualified counsel before launch.</p>
          <article>
            <h2 className="font-display text-2xl text-noir">Catalogue and availability</h2>
            <p className="mt-3">Product details, prices and stock in this preview are sample data. An order is only accepted after payment is verified by the payment provider and confirmed by Pixzle Couture.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Payments</h2>
            <p className="mt-3">Payment totals are shown in Nigerian naira. A test-mode payment is simulated and does not charge a card. Paystack transactions are subject to Paystack&apos;s terms and verification.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Returns and delivery</h2>
            <p className="mt-3">Delivery fees are shown at checkout. Final delivery estimates, returns, exchanges, cancellation and refund conditions must be confirmed in the published client-care policy before production orders are accepted.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Applicable terms</h2>
            <p className="mt-3">These preview terms are not a substitute for final legal terms. Add the operating entity, registered address, governing law, dispute process and consumer rights information after legal review.</p>
          </article>
        </div>
      </section>
    </>
  );
}
