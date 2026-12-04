import type { MetadataRoute } from "next";
import { getProducts } from "@/data/catalog";
import { productCategories } from "@/types/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const fixedPages = [
    "",
    "/shop",
    "/lookbook",
    "/about",
    "/bespoke",
    "/contact",
    "/fit-guide",
    "/faq",
    "/shipping-returns",
    "/privacy",
    "/terms",
  ];
  return [
    ...fixedPages.map((route) => ({
      url: new URL(route, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: route === "" ? 1 : 0.6,
    })),
    ...productCategories.map(({ slug }) => ({
      url: new URL(`/shop/${slug}`, siteUrl).toString(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...getProducts().map((product) => ({
      url: new URL(`/product/${product.slug}`, siteUrl).toString(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
