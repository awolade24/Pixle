export const productCategories = [
  { slug: "suiting", label: "Suiting" },
  { slug: "shirts", label: "Shirts" },
  { slug: "knitwear", label: "Knitwear" },
  { slug: "outerwear", label: "Outerwear" },
  { slug: "trousers", label: "Trousers" },
  { slug: "accessories", label: "Accessories" },
] as const;

export type ProductCategory = (typeof productCategories)[number]["slug"];
export type ColorToken = "noir" | "charcoal" | "stone" | "pearl";
export type FitOption = "slim" | "regular" | "relaxed";

export type ProductColor = {
  name: string;
  token: ColorToken;
};

export type ProductImage = {
  src: string | null;
  alt: string;
  caption: string;
};

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  shortDescription: string;
  colors: ProductColor[];
  sizes: string[];
  lengths?: string[];
  fits: FitOption[];
  fabric: string;
  composition: string;
  weight: string;
  care: string;
  available: boolean;
  stockQuantity: number;
  newSeason: boolean;
  releaseOrder: number;
  images: ProductImage[];
};

export type Collection = {
  slug: string;
  name: string;
  description: string;
  category: ProductCategory;
  productSlugs: string[];
};
