import type { Metadata } from "next";
import { deliveryFees, complimentaryDeliveryThreshold } from "@/config/delivery";
import { PageHero } from "@/components/content/page-hero";
import { formatPrice } from "@/lib/currency";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "Delivery fees and client care information for Pixzle Couture orders in Nigeria.",
};

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHero
        description="Each order is prepared with care. Delivery costs are calculated by destination at checkout, with complimentary delivery above the house threshold."
        eyebrow="Client care / Delivery"
        title="The details, considered."
      />
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-20">
        <div className="mx-auto grid max-w-[1100px] gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-7">
            <h2 className="font-display text-3xl">Delivery across Nigeria</h2>
            <p className="mt-4 text-sm font-light leading-7 text-charcoal">
              Delivery is available to all Nigerian states and the Federal
              Capital Territory. The final fee is shown before payment.
            </p>
            <dl className="mt-7 border-y border-noir/15">
              {Object.entries(deliveryFees).map(([zone, fee]) => (
                <div className="flex justify-between gap-5 border-b border-noir/15 py-4 last:border-b-0" key={zone}>
                  <dt className="text-sm capitalize text-charcoal">{zone.replaceAll("-", " ")}</dt>
                  <dd className="font-display text-lg">{formatPrice(fee)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-charcoal">
              Complimentary delivery over {formatPrice(complimentaryDeliveryThreshold)}.
            </p>
          </div>
          <div className="md:col-span-5">
            <h2 className="font-display text-3xl">Returns & exchanges</h2>
            <p className="mt-4 text-sm font-light leading-7 text-charcoal">
              The return window, eligibility conditions and refund timing have
              not yet been confirmed by the atelier. Please contact client care
              before sending a piece back; do not assume a return is approved
              until the house has replied.
            </p>
            <p className="mt-4 text-xs leading-5 text-charcoal">
              Publish the final policy and delivery estimates here before
              accepting production orders.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
