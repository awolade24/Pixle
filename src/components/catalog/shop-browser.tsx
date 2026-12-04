"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import { getCategoryLabel } from "@/data/mock-products";
import type { Product, ProductCategory } from "@/types/catalog";
import { productCategories } from "@/types/catalog";

type ShopBrowserProps = {
  products: Product[];
  activeCategory?: ProductCategory;
};

const fabricFamilies = ["Wool", "Cotton", "Cashmere", "Linen", "Leather", "Silk"];

function optionsFrom(values: string[]) {
  return Array.from(new Set(values)).sort((first, second) =>
    first.localeCompare(second, "en"),
  );
}

export function ShopBrowser({ products, activeCategory }: ShopBrowserProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") ?? activeCategory ?? "";
  const selectedSize = searchParams.get("size") ?? "";
  const selectedFit = searchParams.get("fit") ?? "";
  const selectedColor = searchParams.get("color") ?? "";
  const selectedFabric = searchParams.get("fabric") ?? "";
  const selectedAvailability = searchParams.get("availability") ?? "";
  const minimumPrice = searchParams.get("minPrice") ?? "";
  const maximumPrice = searchParams.get("maxPrice") ?? "";
  const selectedSort = searchParams.get("sort") ?? "newest";
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  useEffect(() => {
    if (!isFilterOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFilterOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isFilterOpen]);

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory =
        !selectedCategory || product.category === selectedCategory;
      const matchesSize = !selectedSize || product.sizes.includes(selectedSize);
      const matchesFit = !selectedFit || product.fits.includes(selectedFit as Product["fits"][number]);
      const matchesColor =
        !selectedColor ||
        product.colors.some((color) => color.name === selectedColor);
      const fabricText = `${product.fabric} ${product.composition}`.toLowerCase();
      const matchesFabric =
        !selectedFabric || fabricText.includes(selectedFabric.toLowerCase());
      const matchesAvailability =
        selectedAvailability !== "in-stock" || product.available;
      const matchesMinimum =
        !minimumPrice || product.price >= Number(minimumPrice);
      const matchesMaximum =
        !maximumPrice || product.price <= Number(maximumPrice);
      const matchesQuery =
        !query ||
        `${product.name} ${product.fabric} ${product.shortDescription}`
          .toLowerCase()
          .includes(query);

      return (
        matchesCategory &&
        matchesSize &&
        matchesFit &&
        matchesColor &&
        matchesFabric &&
        matchesAvailability &&
        matchesMinimum &&
        matchesMaximum &&
        matchesQuery
      );
    });

    return filtered.sort((first, second) => {
      if (selectedSort === "price-low-high") return first.price - second.price;
      if (selectedSort === "price-high-low") return second.price - first.price;
      return second.releaseOrder - first.releaseOrder;
    });
  }, [
    maximumPrice,
    minimumPrice,
    products,
    query,
    selectedAvailability,
    selectedCategory,
    selectedColor,
    selectedFabric,
    selectedFit,
    selectedSize,
    selectedSort,
  ]);

  const colors = optionsFrom(products.flatMap((product) => product.colors.map((color) => color.name)));

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-5 border-y border-noir/15 py-4">
          <div className="flex items-center gap-5">
            <button
              aria-expanded={isFilterOpen}
              className="inline-flex min-h-11 items-center gap-2 text-[10px] uppercase tracking-[0.14em]"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              type="button"
            >
              <SlidersHorizontal aria-hidden="true" size={16} strokeWidth={1.2} />
              Filters
            </button>
            <p aria-live="polite" className="text-xs text-charcoal">
              {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
            </p>
          </div>
          <label className="flex min-h-11 items-center gap-3 text-[10px] uppercase tracking-[0.14em]">
            Sort
            <select
              aria-label="Sort products"
              className="min-h-11 border-b border-noir/30 bg-transparent pr-7 text-xs normal-case tracking-normal text-noir"
              onChange={(event) => updateFilter("sort", event.target.value)}
              value={selectedSort}
            >
              <option value="newest">Newest</option>
              <option value="price-low-high">Price: low to high</option>
              <option value="price-high-low">Price: high to low</option>
            </select>
          </label>
        </div>

        {isFilterOpen && (
          <div className="hidden border-b border-noir/15 py-6 md:block">
            <FilterFields
              colors={colors}
              maximumPrice={maximumPrice}
              minimumPrice={minimumPrice}
              onCategoryChange={(value) => {
                if (!value && activeCategory) {
                  router.push("/shop", { scroll: false });
                } else if (value === activeCategory) {
                  updateFilter("category", "");
                } else {
                  updateFilter("category", value);
                }
              }}
              products={products}
              selectedAvailability={selectedAvailability}
              selectedCategory={selectedCategory}
              selectedColor={selectedColor}
              selectedFabric={selectedFabric}
              selectedFit={selectedFit}
              selectedSize={selectedSize}
              updateFilter={updateFilter}
            />
            <button
              className="link-underline mt-6 text-[10px] uppercase tracking-[0.14em]"
              onClick={() => router.replace(pathname, { scroll: false })}
              type="button"
            >
              Clear filters
            </button>
          </div>
        )}

        {isFilterOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <button
              aria-label="Close filters"
              className="absolute inset-0 h-full w-full bg-noir/60"
              onClick={() => setIsFilterOpen(false)}
              type="button"
            />
            <aside
              aria-labelledby="mobile-filters-title"
              aria-modal="true"
              className="surface-noir filter-drawer-enter absolute bottom-0 right-0 top-0 w-[min(90vw,420px)] overflow-y-auto bg-noir px-6 pb-10 pt-5 text-pearl"
              role="dialog"
            >
              <div className="flex items-center justify-between border-b border-gold pb-5">
                <h2
                  className="font-display text-3xl tracking-[-0.03em]"
                  id="mobile-filters-title"
                >
                  Refine the edit
                </h2>
                <button
                  aria-label="Close filters"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center"
                  onClick={() => setIsFilterOpen(false)}
                  type="button"
                >
                  <X aria-hidden="true" />
                </button>
              </div>
              <FilterFields
                colors={colors}
                dark
                maximumPrice={maximumPrice}
                minimumPrice={minimumPrice}
                products={products}
                selectedAvailability={selectedAvailability}
                selectedCategory={selectedCategory}
                selectedColor={selectedColor}
                selectedFabric={selectedFabric}
                selectedFit={selectedFit}
                selectedSize={selectedSize}
                updateFilter={updateFilter}
                onCategoryChange={(value) => {
                  if (!value && activeCategory) {
                    router.push("/shop", { scroll: false });
                  } else if (value === activeCategory) {
                    updateFilter("category", "");
                  } else {
                    updateFilter("category", value);
                  }
                }}
              />
              <div className="mt-8 flex gap-3">
                <button
                  className="min-h-12 flex-1 border border-gold px-4 text-[10px] uppercase tracking-[0.14em] text-gold"
                  onClick={() => router.replace(pathname, { scroll: false })}
                  type="button"
                >
                  Clear
                </button>
                <button
                  className="min-h-12 flex-1 bg-gold px-4 text-[10px] uppercase tracking-[0.14em] text-noir"
                  onClick={() => setIsFilterOpen(false)}
                  type="button"
                >
                  View {filteredProducts.length} pieces
                </button>
              </div>
            </aside>
          </div>
        )}

        {filteredProducts.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:mt-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 2xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="border-b border-noir/15 py-24 text-center md:py-32">
            <p className="text-[10px] uppercase tracking-[0.16em] text-charcoal">
              Nothing to show just yet
            </p>
            <h2 className="mt-4 font-display text-3xl tracking-[-0.03em]">
              No pieces match those filters.
            </h2>
            <button
              className="link-underline mt-5 text-[10px] uppercase tracking-[0.14em]"
              onClick={() => router.replace(pathname, { scroll: false })}
              type="button"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function FilterFields({
  colors,
  dark = false,
  maximumPrice,
  minimumPrice,
  onCategoryChange,
  products,
  selectedAvailability,
  selectedCategory,
  selectedColor,
  selectedFabric,
  selectedFit,
  selectedSize,
  updateFilter,
}: {
  colors: string[];
  dark?: boolean;
  maximumPrice: string;
  minimumPrice: string;
  onCategoryChange: (value: string) => void;
  products: Product[];
  selectedAvailability: string;
  selectedCategory: string;
  selectedColor: string;
  selectedFabric: string;
  selectedFit: string;
  selectedSize: string;
  updateFilter: (key: string, value: string) => void;
}) {
  const sizes = optionsFrom(products.flatMap((product) => product.sizes));
  const fits = optionsFrom(products.flatMap((product) => product.fits));
  const labelClass = `text-[9px] uppercase tracking-[0.14em] ${
    dark ? "text-pearl/75" : "text-charcoal"
  }`;
  const inputClass = `mt-2 min-h-11 w-full border-b bg-transparent pr-6 text-xs ${
    dark
      ? "border-gold/60 text-pearl"
      : "border-noir/25 text-noir"
  }`;

  const select = (
    id: string,
    label: string,
    value: string,
    options: { value: string; label: string }[],
    onChange: (value: string) => void,
  ) => (
    <label className={labelClass} htmlFor={`${id}-${dark ? "mobile" : "desktop"}`} key={id}>
      {label}
      <select
        className={inputClass}
        id={`${id}-${dark ? "mobile" : "desktop"}`}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option.value || "all"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="grid gap-x-5 gap-y-5 pt-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
      {select(
        "category",
        "Category",
        selectedCategory,
        [
          { value: "", label: "All categories" },
          ...productCategories.map(({ slug, label }) => ({ value: slug, label })),
        ],
        onCategoryChange,
      )}
      {select(
        "size",
        "Size",
        selectedSize,
        [{ value: "", label: "All sizes" }, ...sizes.map((size) => ({ value: size, label: size }))],
        (value) => updateFilter("size", value),
      )}
      {select(
        "fit",
        "Fit",
        selectedFit,
        [
          { value: "", label: "All fits" },
          ...fits.map((fit) => ({ value: fit, label: fit })),
        ],
        (value) => updateFilter("fit", value),
      )}
      {select(
        "color",
        "Colour",
        selectedColor,
        [
          { value: "", label: "All colours" },
          ...colors.map((color) => ({ value: color, label: color })),
        ],
        (value) => updateFilter("color", value),
      )}
      {select(
        "fabric",
        "Fabric",
        selectedFabric,
        [
          { value: "", label: "All fabrics" },
          ...fabricFamilies.map((fabric) => ({ value: fabric, label: fabric })),
        ],
        (value) => updateFilter("fabric", value),
      )}
      {select(
        "availability",
        "Availability",
        selectedAvailability,
        [
          { value: "", label: "All pieces" },
          { value: "in-stock", label: "Available now" },
        ],
        (value) => updateFilter("availability", value),
      )}
      <fieldset className={`${labelClass} md:col-span-2 xl:col-span-6`}>
        <legend>Price range (₦)</legend>
        <div className="mt-2 grid grid-cols-2 gap-4">
          <label className="sr-only" htmlFor={`minimum-price-${dark ? "mobile" : "desktop"}`}>
            Minimum price
          </label>
          <input
            className={inputClass}
            id={`minimum-price-${dark ? "mobile" : "desktop"}`}
            inputMode="numeric"
            max="850000"
            min="0"
            onChange={(event) => updateFilter("minPrice", event.target.value)}
            placeholder="From"
            type="number"
            value={minimumPrice}
          />
          <label className="sr-only" htmlFor={`maximum-price-${dark ? "mobile" : "desktop"}`}>
            Maximum price
          </label>
          <input
            className={inputClass}
            id={`maximum-price-${dark ? "mobile" : "desktop"}`}
            inputMode="numeric"
            max="850000"
            min="0"
            onChange={(event) => updateFilter("maxPrice", event.target.value)}
            placeholder="To"
            type="number"
            value={maximumPrice}
          />
        </div>
      </fieldset>
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div
      aria-label="Loading collection"
      className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-3 gap-y-10 px-6 py-10 sm:gap-x-5 md:grid-cols-3 md:gap-x-6 md:px-10 2xl:grid-cols-4"
      role="status"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div aria-hidden="true" className="animate-pulse" key={index}>
          <div className="aspect-[4/5] bg-stone" />
          <div className="mt-4 h-4 w-2/3 bg-stone" />
          <div className="mt-3 h-3 w-1/3 bg-stone" />
        </div>
      ))}
      <span className="sr-only">Loading collection</span>
    </div>
  );
}

export function ShopTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="bg-pearl px-6 pb-10 pt-16 md:px-10 md:pb-14 md:pt-20">
      <div className="mx-auto max-w-[1440px]">
        <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
          The collection / Pixzle Couture
        </p>
        <div className="mt-4 grid gap-5 md:grid-cols-12 md:items-end">
          <h1 className="font-display text-5xl leading-none tracking-[-0.04em] md:col-span-7 md:text-7xl">
            {title}
          </h1>
          <p className="max-w-xl text-sm font-light leading-7 text-charcoal md:col-span-5 md:pb-1 md:text-base">
            {description}
          </p>
        </div>
        <nav aria-label="Shop categories" className="mt-8 flex gap-5 overflow-x-auto border-t border-noir/15 pt-5">
          <Link
            className="link-underline shrink-0 text-[10px] uppercase tracking-[0.14em]"
            href="/shop"
          >
            All pieces
          </Link>
          {productCategories.map((category) => (
            <Link
              className="link-underline shrink-0 text-[10px] uppercase tracking-[0.14em] text-charcoal"
              href={`/shop/${category.slug}`}
              key={category.slug}
            >
              {getCategoryLabel(category.slug)}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
