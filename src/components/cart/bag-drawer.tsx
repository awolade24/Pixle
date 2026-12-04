"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { BagLineItem } from "@/components/cart/bag-line-item";
import { BagSummary } from "@/components/cart/bag-summary";
import { getProductBySlug } from "@/data/catalog";
import { useBagStore } from "@/store/bag-store";

export function BagDrawer() {
  const items = useBagStore((state) => state.items);
  const isOpen = useBagStore((state) => state.isCartOpen);
  const closeCart = useBagStore((state) => state.closeCart);
  const removeItem = useBagStore((state) => state.removeItem);
  const setQuantity = useBagStore((state) => state.setQuantity);
  const subtotal = items.reduce((total, item) => {
    const product = getProductBySlug(item.productSlug);
    return total + (product?.price ?? 0) * item.quantity;
  }, 0);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [closeCart, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        aria-label="Close shopping bag"
        className="absolute inset-0 h-full w-full bg-noir/55"
        onClick={closeCart}
        type="button"
      />
      <aside
        aria-labelledby="bag-drawer-title"
        aria-modal="true"
        className="fixed bottom-0 right-0 top-0 flex w-[min(100vw,520px)] flex-col border-l border-noir/15 bg-pearl px-6 pb-6 pt-5 sm:px-8"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-noir/15 pb-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              Pixzle Couture
            </p>
            <h2
              className="mt-1 font-display text-3xl tracking-[-0.03em]"
              id="bag-drawer-title"
            >
              Your bag
            </h2>
          </div>
          <button
            aria-label="Close shopping bag"
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
            onClick={closeCart}
            type="button"
          >
            <X aria-hidden="true" size={20} strokeWidth={1.2} />
          </button>
        </div>
        {items.length > 0 ? (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {items.map((item) => {
                const product = getProductBySlug(item.productSlug);
                if (!product) return null;
                return (
                  <BagLineItem
                    compact
                    item={item}
                    key={item.key}
                    onQuantityChange={setQuantity}
                    onRemove={removeItem}
                    product={product}
                  />
                );
              })}
            </div>
            <Link
              className="link-underline mb-4 mt-3 self-start text-[9px] uppercase tracking-[0.14em]"
              href="/cart"
              onClick={closeCart}
            >
              View full bag
            </Link>
            <BagSummary
              checkoutHref="/checkout"
              onCheckout={closeCart}
              subtotal={subtotal}
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-[10px] uppercase tracking-[0.16em] text-charcoal">
              A considered beginning
            </p>
            <p className="mt-4 font-display text-3xl">Your bag is empty.</p>
            <p className="mt-3 max-w-xs text-sm font-light leading-6 text-charcoal">
              Explore the collection and find a piece that feels like your own.
            </p>
            <Link
              className="link-underline mt-7 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.15em]"
              href="/shop"
              onClick={closeCart}
            >
              Discover the collection
              <ArrowRight aria-hidden="true" size={14} strokeWidth={1.2} />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
