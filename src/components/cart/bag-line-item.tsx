"use client";

import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import type { Product } from "@/types/catalog";
import type { BagItem } from "@/store/bag-store";
import { formatPrice } from "@/lib/currency";
import { MAX_BAG_QUANTITY } from "@/store/bag-store";
import { ProductMedia } from "@/components/catalog/product-media";

type BagLineItemProps = {
  item: BagItem;
  product: Product;
  compact?: boolean;
  onRemove: (key: string) => void;
  onQuantityChange: (key: string, quantity: number) => void;
};

export function BagLineItem({
  item,
  product,
  compact = false,
  onRemove,
  onQuantityChange,
}: BagLineItemProps) {
  return (
    <article
      className={`grid border-b border-noir/15 py-5 ${
        compact ? "grid-cols-[84px_1fr]" : "grid-cols-[112px_1fr] sm:grid-cols-[136px_1fr]"
      } gap-4`}
    >
      <Link
        aria-label={`View ${product.name}`}
        className="block h-fit overflow-hidden"
        href={`/product/${product.slug}`}
      >
        <ProductMedia images={product.images.slice(0, 1)} name={product.name} />
      </Link>
      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              className="font-display text-lg leading-tight tracking-[-0.02em]"
              href={`/product/${product.slug}`}
            >
              {product.name}
            </Link>
            <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-charcoal">
              {item.color} /{" "}
              {item.length
                ? `Waist ${item.size}, length ${item.length}`
                : `Size ${item.size}`}{" "}
              / {item.fit} fit
            </p>
            <p className="mt-3 font-display text-base">
              {formatPrice(product.price)}
            </p>
          </div>
          <button
            aria-label={`Remove ${product.name} from bag`}
            className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center"
            onClick={() => onRemove(item.key)}
            type="button"
          >
            <X aria-hidden="true" size={16} strokeWidth={1.2} />
          </button>
        </div>
        <div className="mt-auto flex items-center justify-between pt-5">
          <div className="inline-flex items-center border border-noir/20">
            <button
              aria-label={`Decrease ${product.name} quantity`}
              className="inline-flex min-h-9 min-w-9 items-center justify-center"
              onClick={() => onQuantityChange(item.key, item.quantity - 1)}
              type="button"
            >
              <Minus aria-hidden="true" size={14} strokeWidth={1.2} />
            </button>
            <span
              aria-label={`${item.quantity} items`}
              className="min-w-8 text-center text-xs"
            >
              {item.quantity}
            </span>
            <button
              aria-label={`Increase ${product.name} quantity`}
              className="inline-flex min-h-9 min-w-9 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
              disabled={item.quantity >= MAX_BAG_QUANTITY || item.quantity >= product.stockQuantity}
              onClick={() => onQuantityChange(item.key, item.quantity + 1)}
              type="button"
            >
              <Plus aria-hidden="true" size={14} strokeWidth={1.2} />
            </button>
          </div>
          <p className="font-display text-base">
            {formatPrice(product.price * item.quantity)}
          </p>
        </div>
      </div>
    </article>
  );
}
