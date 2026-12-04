import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductDetails } from "@/components/product/product-details";
import { getProductBySlug, getProducts } from "@/data/catalog";
import { formatPrice } from "@/lib/currency";
import { products } from "@/data/mock-products";
import { findLocalImage } from "@/server/image-assets";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) return { title: "Piece not found" };

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  const relatedProducts = getProducts(product.category)
    .filter((item) => item.slug !== product.slug)
    .slice(0, 3);
  const structuredProduct = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.slug,
    category: product.category,
    ...(product.images.some((image) => image.src && findLocalImage(image.src))
      ? {
          image: product.images.flatMap((image) => {
            const availableImage = image.src && findLocalImage(image.src);
            return availableImage ? [new URL(availableImage, process.env.SITE_URL || "http://localhost:3000").toString()] : [];
          }),
        }
      : {}),
    brand: { "@type": "Brand", name: "Pixzle Couture" },
    url: new URL(
      `/product/${product.slug}`,
      process.env.SITE_URL || "http://localhost:3000",
    ).toString(),
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: String(product.price),
      availability: product.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url: new URL(
        `/product/${product.slug}`,
        process.env.SITE_URL || "http://localhost:3000",
      ).toString(),
    },
  };

  return (
    <>
      <ProductDetails product={product} />
      <section className="bg-stone/40 px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
            Considered together
          </p>
          <div className="mt-4 flex items-end justify-between gap-5">
            <h2 className="font-display text-4xl tracking-[-0.04em] md:text-5xl">
              Complete the look
            </h2>
            <p className="hidden max-w-sm text-sm font-light leading-6 text-charcoal sm:block">
              Pieces from the same edit, chosen to sit naturally together.
            </p>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6">
            {relatedProducts.slice(0, 2).map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </div>
      </section>
      <section className="bg-pearl px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
            The house / Selected pieces
          </p>
          <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
            You may also like
          </h2>
          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6">
            {relatedProducts.map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </div>
      </section>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredProduct).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      <span className="sr-only">
        {product.name} — {formatPrice(product.price)}
      </span>
    </>
  );
}
