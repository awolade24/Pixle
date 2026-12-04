import Link from "next/link";
import { getCategoryLabel } from "@/data/mock-products";
import { formatPrice } from "@/lib/currency";
import type { ColorToken, Product } from "@/types/catalog";
import { ProductMedia } from "@/components/catalog/product-media";

const swatchClasses: Record<ColorToken, string> = {
  noir: "bg-noir",
  charcoal: "bg-charcoal",
  stone: "bg-stone",
  pearl: "bg-pearl",
};

type ProductCardProps = {
  product: Product;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  return (
    <article className="min-w-0">
      <Link
        aria-label={`${product.name}, ${formatPrice(product.price)}`}
        className="group block"
        href={`/product/${product.slug}`}
      >
        <div className="relative">
          <ProductMedia
            images={product.images}
            name={product.name}
            priority={priority}
          />
          {product.newSeason && (
            <span className="absolute left-3 top-3 bg-pearl/90 px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-charcoal">
              New season
            </span>
          )}
          <span className="absolute bottom-3 left-3 hidden border border-noir/30 bg-pearl/95 px-3 py-2 text-[9px] uppercase tracking-[0.14em] text-noir opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block">
            View piece
          </span>
        </div>
        <div className="flex items-start justify-between gap-3 pt-4">
          <div className="min-w-0">
            <h3 className="font-display text-lg leading-tight tracking-[-0.02em] md:text-xl">
              {product.name}
            </h3>
            <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-charcoal">
              {getCategoryLabel(product.category)}
            </p>
            <div
              aria-label={`Available colours: ${product.colors.map((color) => color.name).join(", ")}`}
              className="mt-3 flex gap-1.5"
              role="img"
            >
              {product.colors.map((color) => (
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 border border-noir/20 ${swatchClasses[color.token]}`}
                  key={color.name}
                />
              ))}
            </div>
          </div>
          <p className="shrink-0 font-display text-base md:text-lg">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
