"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { getProductBySlug } from "@/data/catalog";
import { useBagStore } from "@/store/bag-store";

export function WishlistPageContent() {
  const wishlistSlugs = useBagStore((state) => state.wishlistSlugs);
  const hasHydrated = useBagStore((state) => state.hasHydrated);
  const toggleWishlist = useBagStore((state) => state.toggleWishlist);
  const products = wishlistSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((product) => product !== undefined);

  if (!hasHydrated) {
    return (
      <div aria-label="Loading wishlist" className="min-h-72 animate-pulse bg-stone/30" role="status">
        <span className="sr-only">Loading wishlist</span>
      </div>
    );
  }

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1440px]">
        {products.length === 0 ? (
          <div className="border-y border-noir/15 py-20 text-center md:py-28">
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              Kept for another day
            </p>
            <h2 className="mt-4 font-display text-4xl tracking-[-0.04em]">
              Your wishlist is quiet.
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm font-light leading-6 text-charcoal">
              Save pieces as you explore and they will be gathered here.
            </p>
            <Link
              className="mt-7 inline-flex min-h-12 items-center justify-center bg-noir px-7 text-[10px] uppercase tracking-[0.15em] text-gold"
              href="/shop"
            >
              Discover the collection
            </Link>
          </div>
        ) : (
          <>
            <p className="border-y border-noir/15 py-4 text-xs text-charcoal">
              {products.length} {products.length === 1 ? "saved piece" : "saved pieces"}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-x-6 md:gap-y-14 2xl:grid-cols-4">
              {products.map((product) => (
                <div className="relative" key={product.slug}>
                  <ProductCard product={product} />
                  <button
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center border border-noir/15 bg-pearl"
                    onClick={() => toggleWishlist(product.slug)}
                    type="button"
                  >
                    <Heart aria-hidden="true" className="fill-noir" size={17} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
