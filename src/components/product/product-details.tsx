"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { FitGuideDialog } from "@/components/product/fit-guide-dialog";
import { ProductGallery } from "@/components/product/product-gallery";
import { formatPrice } from "@/lib/currency";
import { useBagStore } from "@/store/bag-store";
import type { ColorToken, Product } from "@/types/catalog";

const colorClasses: Record<ColorToken, string> = {
  noir: "bg-noir",
  charcoal: "bg-charcoal",
  stone: "bg-stone",
  pearl: "bg-pearl",
};

export function ProductDetails({ product }: { product: Product }) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedLength, setSelectedLength] = useState("");
  const [selectedFit, setSelectedFit] = useState(product.fits[0] ?? "regular");
  const [isFitGuideOpen, setIsFitGuideOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const [addedMessage, setAddedMessage] = useState("");
  const wishlistSlugs = useBagStore((state) => state.wishlistSlugs);
  const toggleWishlist = useBagStore((state) => state.toggleWishlist);
  const addItem = useBagStore((state) => state.addItem);
  const isWishlisted = wishlistSlugs.includes(product.slug);

  const handleAddToBag = () => {
    if (!selectedSize) {
      setValidationMessage("Choose a size to add this piece to your bag.");
      return;
    }

    if (product.lengths && !selectedLength) {
      setValidationMessage("Choose a trouser length to continue.");
      return;
    }

    addItem({
      productSlug: product.slug,
      size: selectedSize,
      length: selectedLength || undefined,
      color: selectedColor,
      fit: selectedFit,
    });
    setValidationMessage("");
    setAddedMessage(`${product.name} has been added to your bag.`);
  };

  return (
    <>
      <section className="bg-pearl px-6 pb-20 pt-10 md:px-10 md:pb-28 md:pt-14">
        <div className="mx-auto max-w-[1440px]">
          <nav aria-label="Breadcrumb" className="mb-7 text-[9px] uppercase tracking-[0.14em] text-charcoal">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link className="link-underline" href="/shop">
                  Shop
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  className="link-underline"
                  href={`/shop/${product.category}`}
                >
                  {product.category}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{product.name}</li>
            </ol>
          </nav>

          <div className="grid gap-8 md:grid-cols-12 md:gap-10 lg:gap-14">
            <div className="md:col-span-7">
              <ProductGallery images={product.images} name={product.name} />
            </div>

            <div className="md:col-span-5 lg:pt-6">
              {product.newSeason && (
                <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
                  New season
                </p>
              )}
              <h1 className="mt-2 font-display text-4xl leading-[1.05] tracking-[-0.04em] md:text-5xl">
                {product.name}
              </h1>
              <p className="mt-4 font-display text-2xl">
                {formatPrice(product.price)}
              </p>
              <p className="mt-5 max-w-lg text-sm font-light leading-7 text-charcoal">
                {product.shortDescription}
              </p>
              <p className="mt-5 text-[9px] uppercase tracking-[0.14em] text-charcoal">
                {product.fabric} / {product.weight}
              </p>
              <p className="mt-4 text-[10px] uppercase tracking-[0.12em]">
                {product.available && product.stockQuantity > 0
                  ? "Available now"
                  : "Currently unavailable"}
              </p>

              <div className="mt-7 border-t border-noir/15 pt-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[10px] uppercase tracking-[0.14em]">
                    Colour <span className="text-charcoal">/ {selectedColor}</span>
                  </p>
                  <span className="text-[9px] text-charcoal">
                    {product.colors.length} colours
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  {product.colors.map((color) => (
                    <button
                      aria-label={`Select ${color.name}`}
                      aria-pressed={selectedColor === color.name}
                      className={`h-9 w-9 border p-1 ${
                        selectedColor === color.name
                          ? "border-noir"
                          : "border-noir/15"
                      }`}
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      type="button"
                    >
                      <span
                        aria-hidden="true"
                        className={`block h-full w-full border border-noir/10 ${colorClasses[color.token]}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 border-t border-noir/15 pt-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[10px] uppercase tracking-[0.14em]">
                    {product.lengths ? "Waist size" : "Size"}
                  </p>
                  <button
                    className="link-underline text-[9px] uppercase tracking-[0.13em]"
                    onClick={() => setIsFitGuideOpen(true)}
                    type="button"
                  >
                    Fit guide
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {product.sizes.map((size) => (
                    <button
                      aria-pressed={selectedSize === size}
                      className={`min-h-11 border text-xs ${
                        selectedSize === size
                          ? "border-noir bg-noir text-pearl"
                          : "border-noir/20 text-noir"
                      }`}
                      key={size}
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationMessage("");
                      }}
                      type="button"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {product.lengths && (
                <fieldset className="mt-6">
                  <legend className="text-[10px] uppercase tracking-[0.14em]">
                    Trouser length
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.lengths.map((length) => (
                      <button
                        aria-pressed={selectedLength === length}
                        className={`min-h-11 min-w-14 border px-3 text-xs ${
                          selectedLength === length
                            ? "border-noir bg-noir text-pearl"
                            : "border-noir/20 text-noir"
                        }`}
                        key={length}
                        onClick={() => {
                          setSelectedLength(length);
                          setValidationMessage("");
                        }}
                        type="button"
                      >
                        {length}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className="mt-6">
                <legend className="text-[10px] uppercase tracking-[0.14em]">
                  Fit
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.fits.map((fit) => (
                    <button
                      aria-pressed={selectedFit === fit}
                      className={`min-h-11 border px-4 text-[10px] uppercase tracking-[0.12em] ${
                        selectedFit === fit
                          ? "border-noir bg-noir text-pearl"
                          : "border-noir/20 text-noir"
                      }`}
                      key={fit}
                      onClick={() => setSelectedFit(fit)}
                      type="button"
                    >
                      {fit}
                    </button>
                  ))}
                </div>
              </fieldset>

              {validationMessage && (
                <p className="mt-4 text-xs text-charcoal" role="alert">
                  {validationMessage}
                </p>
              )}
              <div className="mt-7 grid grid-cols-[1fr_52px] gap-3">
                <button
                  className="min-h-12 border border-noir bg-noir px-5 text-[10px] font-medium uppercase tracking-[0.15em] text-gold transition-colors duration-300 hover:bg-transparent hover:text-noir disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!product.available || product.stockQuantity < 1}
                  onClick={handleAddToBag}
                  type="button"
                >
                  {product.available && product.stockQuantity > 0
                    ? "Add to bag"
                    : "Unavailable"}
                </button>
                <button
                  aria-label={
                    isWishlisted
                      ? `Remove ${product.name} from wishlist`
                      : `Add ${product.name} to wishlist`
                  }
                  aria-pressed={isWishlisted}
                  className="inline-flex min-h-12 items-center justify-center border border-noir/30"
                  onClick={() => toggleWishlist(product.slug)}
                  type="button"
                >
                  <Heart
                    aria-hidden="true"
                    className={isWishlisted ? "fill-noir" : ""}
                    size={19}
                    strokeWidth={1.2}
                  />
                </button>
              </div>
              {addedMessage && (
                <p className="mt-3 text-xs text-charcoal" role="status">
                  {addedMessage}
                </p>
              )}
              <Link
                className="link-underline mt-4 inline-block text-[9px] uppercase tracking-[0.14em] text-charcoal"
                href="/wishlist"
              >
                View your wishlist
              </Link>

              <div className="mt-8 border-t border-noir/15">
                <details className="group border-b border-noir/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                    Fabric & composition
                    <span aria-hidden="true" className="text-base">+</span>
                  </summary>
                  <div className="pb-5 text-sm font-light leading-6 text-charcoal">
                    <p>{product.fabric}</p>
                    <p className="mt-2">{product.composition}</p>
                    <p className="mt-2">Cloth weight: {product.weight}</p>
                  </div>
                </details>
                <details className="group border-b border-noir/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                    Care
                    <span aria-hidden="true" className="text-base">+</span>
                  </summary>
                  <p className="pb-5 text-sm font-light leading-6 text-charcoal">
                    {product.care}
                  </p>
                </details>
                <details className="group border-b border-noir/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[10px] uppercase tracking-[0.14em]">
                    Delivery & returns
                    <span aria-hidden="true" className="text-base">+</span>
                  </summary>
                  <div className="pb-5 text-sm font-light leading-6 text-charcoal">
                    <p>Complimentary delivery over ₦150,000.</p>
                    <p className="mt-2">
                      Returns are accepted within 14 days of delivery, provided
                      the piece is unworn and in its original condition.
                    </p>
                    <Link
                      className="link-underline mt-3 inline-block text-[10px] uppercase tracking-[0.12em]"
                      href="/shipping-returns"
                    >
                      Shipping & returns
                    </Link>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isFitGuideOpen && (
        <FitGuideDialog onClose={() => setIsFitGuideOpen(false)} />
      )}
    </>
  );
}
