"use client";

import Link from "next/link";
import { BagLineItem } from "@/components/cart/bag-line-item";
import { BagSummary } from "@/components/cart/bag-summary";
import { getProductBySlug } from "@/data/catalog";
import { useBagStore } from "@/store/bag-store";

export function CartPageContent() {
  const items = useBagStore((state) => state.items);
  const hasHydrated = useBagStore((state) => state.hasHydrated);
  const removeItem = useBagStore((state) => state.removeItem);
  const setQuantity = useBagStore((state) => state.setQuantity);
  const subtotal = items.reduce((total, item) => {
    const product = getProductBySlug(item.productSlug);
    return total + (product?.price ?? 0) * item.quantity;
  }, 0);

  if (!hasHydrated) {
    return (
      <div aria-label="Loading bag" className="min-h-72 animate-pulse bg-stone/30" role="status">
        <span className="sr-only">Loading bag</span>
      </div>
    );
  }

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1440px]">
        {items.length === 0 ? (
          <div className="border-y border-noir/15 py-20 text-center md:py-28">
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              A considered beginning
            </p>
            <h2 className="mt-4 font-display text-4xl tracking-[-0.04em]">
              Your bag is empty.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm font-light leading-6 text-charcoal">
              Explore the collection and find a piece that feels like your own.
            </p>
            <Link
              className="mt-7 inline-flex min-h-12 items-center justify-center bg-noir px-7 text-[10px] uppercase tracking-[0.15em] text-gold"
              href="/shop"
            >
              Discover the collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between border-y border-noir/15 py-4">
                <p className="text-[9px] uppercase tracking-[0.15em]">
                  Your pieces
                </p>
                <p className="text-xs text-charcoal">
                  {items.reduce((count, item) => count + item.quantity, 0)}{" "}
                  {items.length === 1 ? "line item" : "line items"}
                </p>
              </div>
              {items.map((item) => {
                const product = getProductBySlug(item.productSlug);
                if (!product) return null;
                return (
                  <BagLineItem
                    item={item}
                    key={item.key}
                    onQuantityChange={setQuantity}
                    onRemove={removeItem}
                    product={product}
                  />
                );
              })}
              <Link
                className="link-underline mt-6 inline-block text-[9px] uppercase tracking-[0.14em]"
                href="/shop"
              >
                Continue exploring
              </Link>
            </div>
            <aside className="h-fit lg:col-span-4 lg:pt-14">
              <div className="border border-noir/15 p-5 sm:p-7">
                <h2 className="font-display text-2xl">Order summary</h2>
                <BagSummary subtotal={subtotal} />
              </div>
              <p className="mt-4 text-xs font-light leading-5 text-charcoal">
                Need a considered adjustment?{" "}
                <Link className="link-underline" href="/bespoke">
                  Speak with the atelier
                </Link>
                .
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
