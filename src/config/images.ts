import type { ProductImage } from "@/types/catalog";

export const supportedImageExtensions = [".jpg", ".jpeg", ".png", ".webp"] as const;

const productViews = [
  { view: "front view", caption: "Portrait / 01" },
  { view: "three-quarter view", caption: "Three-quarter / 02" },
  { view: "tailoring detail", caption: "Detail / 03" },
  { view: "fabric close-up", caption: "Fabric / 04" },
] as const;

const productAltOverrides: Record<string, Partial<Record<number, string>>> = {};

export const imageSlots = {
  homeHero: "/images/hero/home.jpg",
  collection: (slug: string) => `/images/collections/${slug}.jpg`,
  lookbook: (index: number) => `/images/lookbook/${String(index).padStart(2, "0")}.jpg`,
  atelier: {
    src: "/images/lookbook/04.jpg",
    alt: "Pixzle Couture atelier, hands at work",
  },
  product: (slug: string, index: number) =>
    `/images/products/${slug}/${index + 1}.jpg`,
};

export function getProductImageSlots(slug: string, name: string): ProductImage[] {
  return productViews.map(({ view, caption }, index) => ({
    src: imageSlots.product(slug, index),
    alt: productAltOverrides[slug]?.[index] ?? `${name}, ${view}`,
    caption,
  }));
}

export function imageCandidates(src: string) {
  const base = src.replace(/\.(?:jpe?g|png|webp)$/i, "");
  return supportedImageExtensions.map((extension) => `${base}${extension}`);
}
