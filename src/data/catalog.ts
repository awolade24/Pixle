import { collections, products } from "@/data/mock-products";
import type { Collection, Product, ProductCategory } from "@/types/catalog";

export interface CatalogDataSource {
  getProducts(): Product[];
  getProductBySlug(slug: string): Product | undefined;
  getCollections(): Collection[];
}

const localCatalog: CatalogDataSource = {
  getProducts: () => products,
  getProductBySlug: (slug) => products.find((item) => item.slug === slug),
  getCollections: () => collections,
};

export const catalog: CatalogDataSource = localCatalog;

export function getProducts(category?: ProductCategory) {
  const allProducts = catalog.getProducts();
  return category
    ? allProducts.filter((product) => product.category === category)
    : allProducts;
}

export function getProductBySlug(slug: string) {
  return catalog.getProductBySlug(slug);
}

export function getCollections() {
  return catalog.getCollections();
}
