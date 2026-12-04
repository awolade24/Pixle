import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ShopBrowser,
  ShopSkeleton,
  ShopTitle,
} from "@/components/catalog/shop-browser";
import { getProducts } from "@/data/catalog";
import {
  productCategories,
  type ProductCategory,
} from "@/types/catalog";

const categoryDescriptions: Record<ProductCategory, string> = {
  suiting: "Soft structure and precise cloth for a more personal formality.",
  shirts: "Considered collars, fine cotton and a cleaner everyday line.",
  knitwear: "Quiet layers in fine merino, cashmere and cotton.",
  outerwear: "Assured silhouettes, made for the turn of the season.",
  trousers: "A measured fit, balanced proportions and considered cloth.",
  accessories: "Finishing details, chosen with the same care as the whole.",
};

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  return productCategories.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const categoryConfig = productCategories.find((item) => item.slug === category);

  if (!categoryConfig) {
    return { title: "Collection" };
  }

  return {
    title: categoryConfig.label,
    description: categoryDescriptions[categoryConfig.slug],
    openGraph: {
      title: `${categoryConfig.label} | Pixzle Couture`,
      description: categoryDescriptions[categoryConfig.slug],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const categoryConfig = productCategories.find((item) => item.slug === category);

  if (!categoryConfig) notFound();

  return (
    <>
      <ShopTitle
        description={categoryDescriptions[categoryConfig.slug]}
        title={categoryConfig.label}
      />
      <Suspense fallback={<ShopSkeleton />}>
        <ShopBrowser
          activeCategory={categoryConfig.slug}
          products={getProducts()}
        />
      </Suspense>
    </>
  );
}
