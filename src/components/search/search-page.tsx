"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ProductCard } from "@/components/catalog/product-card";
import type { Product } from "@/types/catalog";

export function SearchPage({ products }: { products: Product[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    return products.filter((product) =>
      [
        product.name,
        product.category,
        product.shortDescription,
        product.fabric,
        product.colors.map((color) => color.name).join(" "),
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(term),
    );
  }, [products, query]);

  useEffect(() => {
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const inertSiblings = Array.from(document.body.children).filter(
      (child) => child.tagName !== "MAIN" && !child.hasAttribute("inert"),
    );
    inertSiblings.forEach((child) => child.setAttribute("inert", ""));
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.push("/");
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      inertSiblings.forEach((child) => child.removeAttribute("inert"));
    };
  }, [router]);

  return (
    <section
      aria-labelledby="search-overlay-title"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-pearl px-6 pb-24 pt-8 md:px-10 md:pb-32 md:pt-12"
      ref={dialogRef}
      role="dialog"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex items-start justify-between gap-6 border-b border-noir/15 pb-6">
          <div>
            <p className="text-[9px] uppercase tracking-[0.18em] text-charcoal">
              Find your piece
            </p>
            <h1 className="mt-3 font-display text-5xl tracking-[-0.045em] md:text-7xl" id="search-overlay-title">
              Search
            </h1>
          </div>
          <Link
            aria-label="Close search"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-noir/20 text-noir"
            href="/"
          >
            <X aria-hidden="true" size={18} strokeWidth={1.3} />
          </Link>
        </div>
        <label className="mt-9 block max-w-3xl">
          <span className="sr-only">Search products</span>
          <input
            autoComplete="off"
            className="min-h-14 w-full border-b border-noir/40 bg-transparent px-1 text-lg text-noir placeholder:text-charcoal focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir md:text-2xl"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pieces, cloth or colour"
            ref={inputRef}
            type="search"
            value={query}
          />
        </label>
        <p aria-live="polite" className="mt-6 text-sm text-charcoal" role="status">
          {!query.trim()
            ? "Begin with a piece, fabric or colour."
            : `${results.length} ${results.length === 1 ? "piece" : "pieces"} found`}
        </p>
        {query.trim() && results.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 md:gap-6">
            {results.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : null}
        {query.trim() && results.length === 0 ? (
          <p className="mt-8 border-y border-noir/15 py-8 font-display text-2xl">
            No pieces found. Try a different detail.
          </p>
        ) : null}
      </div>
    </section>
  );
}
