import { Suspense } from "react";
import type { Metadata } from "next";
import {
  ShopBrowser,
  ShopSkeleton,
  ShopTitle,
} from "@/components/catalog/shop-browser";
import { getProducts } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Discover considered tailoring, knitwear, shirts and everyday pieces from Pixzle Couture.",
  openGraph: {
    title: "Shop | Pixzle Couture",
    description:
      "Discover considered tailoring, knitwear, shirts and everyday pieces from Pixzle Couture.",
  },
};

export default function ShopPage() {
  return (
    <>
      <ShopTitle
        description="A considered wardrobe of precise tailoring, fine cloth and enduring essentials."
        title="All pieces"
      />
      <Suspense fallback={<ShopSkeleton />}>
        <ShopBrowser products={getProducts()} />
      </Suspense>
    </>
  );
}
