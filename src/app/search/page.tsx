import type { Metadata } from "next";
import { SearchPage } from "@/components/search/search-page";
import { getProducts } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Search",
  description: "Find a Pixzle Couture piece by name, fabric, category or colour.",
  robots: { index: false, follow: true },
};

export default function SearchRoute() {
  return <SearchPage products={getProducts()} />;
}
