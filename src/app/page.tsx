import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/catalog/product-card";
import { ImageWithFallback } from "@/components/content/image-with-fallback";
import { NewsletterPreview } from "@/components/forms/newsletter-preview";
import { getCollections, getProducts } from "@/data/catalog";
import { productCategories } from "@/types/catalog";
import { imageSlots } from "@/config/images";

export const metadata: Metadata = {
  title: "Considered Menswear",
  description:
    "Quietly assured tailoring, considered for the shape of the day and the hours beyond it.",
  openGraph: {
    title: "Pixzle Couture | Considered Menswear",
    description:
      "A private atelier for the considered man. Discover tailored menswear from Pixzle Couture.",
  },
};

export default function HomePage() {
  const allProducts = getProducts();
  const featuredProducts = [...allProducts]
    .sort((first, second) => second.releaseOrder - first.releaseOrder)
    .slice(0, 4);
  const collections = getCollections();

  return (
    <>
      <section className="surface-noir relative overflow-hidden bg-noir text-pearl">
        <div className="mx-auto grid min-h-[78svh] max-w-[1440px] items-center gap-12 px-6 pb-20 pt-32 md:min-h-[calc(82svh+88px)] md:grid-cols-12 md:px-10 md:pb-24 md:pt-36">
          <div className="relative z-10 md:col-span-7">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
              The new season / 01
            </p>
            <h1 className="mt-7 max-w-3xl font-display text-5xl leading-[0.98] tracking-[-0.045em] md:text-7xl lg:text-8xl">
              An autumn in a new light.
            </h1>
            <div className="mt-9 h-px w-20 bg-gold" />
            <p className="mt-7 max-w-lg text-base font-light leading-7 text-pearl/80 md:text-lg">
              Quietly assured tailoring, considered for the shape of the day
              and the hours beyond it.
            </p>
            <Link
              className="mt-9 inline-flex min-h-12 items-center justify-center border border-gold bg-gold px-7 text-xs font-medium uppercase tracking-[0.15em] text-noir transition-colors duration-300 hover:bg-transparent hover:text-gold"
              href="/shop"
            >
              Shop the collection
            </Link>
          </div>
          <div className="hidden md:col-span-5 md:block">
            <EditorialPlaceholder
              caption="Autumn tailoring / Campaign image"
              className="min-h-[520px]"
              inverse
              priority
              sizes="(max-width: 767px) 100vw, 42vw"
              src={imageSlots.homeHero}
            />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute bottom-8 left-6 h-px w-10 bg-gold md:left-10"
        />
      </section>

      <section className="bg-pearl px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
                The wardrobe, considered
              </p>
              <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] md:text-6xl">
                Collections
              </h2>
            </div>
            <Link
              className="link-underline hidden pb-2 text-[10px] uppercase tracking-[0.15em] md:inline-block"
              href="/shop"
            >
              View all pieces
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {collections.map((collection, index) => (
              <Link
                className="group"
                href={`/shop/${collection.category}`}
                key={collection.slug}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                  <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                    <EditorialPlaceholder
                      alt={`${collection.name}, collection image`}
                      caption={collection.description}
                      className="h-full w-full"
                      inverse={index === 1}
                      sizes="(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) calc(50vw - 2rem), 33vw"
                      src={imageSlots.collection(collection.slug)}
                    />
                  </div>
                  <p
                    className={`absolute left-6 top-6 text-[9px] uppercase tracking-[0.16em] ${
                      index === 1 ? "text-pearl/80" : "text-charcoal"
                    }`}
                  >
                    Collection / 0{index + 1}
                  </p>
                  <span
                    className={`absolute bottom-0 left-0 right-0 block px-6 pb-7 pt-24 ${
                      index === 1
                        ? "text-pearl"
                        : "text-noir"
                    }`}
                  >
                    <span className="block font-display text-3xl leading-tight tracking-[-0.03em] md:text-4xl">
                      {collection.name}
                    </span>
                    <span className="mt-3 block max-w-xs text-sm font-light leading-6">
                      {collection.description}
                    </span>
                    <span className="link-underline mt-5 inline-block text-[9px] uppercase tracking-[0.16em]">
                      Explore the edit
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Link
            className="link-underline mt-7 inline-block text-[10px] uppercase tracking-[0.15em] md:hidden"
            href="/shop"
          >
            View all pieces
          </Link>
          <nav aria-label="Shop by category" className="mt-12 flex flex-wrap gap-x-7 gap-y-4 border-t border-noir/15 pt-6">
            {productCategories.map((category) => (
              <Link
                className="link-underline text-[10px] uppercase tracking-[0.14em] text-charcoal"
                href={`/shop/${category.slug}`}
                key={category.slug}
              >
                {category.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-end justify-between gap-6 border-t border-noir/15 pt-12">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
                Recently arrived
              </p>
              <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] md:text-6xl">
                New arrivals
              </h2>
            </div>
            <Link
              className="link-underline hidden pb-2 text-[10px] uppercase tracking-[0.15em] sm:inline-block"
              href="/shop?sort=newest"
            >
              Discover more
            </Link>
          </div>
          <div className="mt-10 grid grid-flow-col auto-cols-[78%] gap-5 overflow-x-auto pb-5 sm:auto-cols-[44%] md:grid-flow-row md:grid-cols-4 md:auto-cols-auto md:overflow-visible md:pb-0 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
              />
            ))}
          </div>
          <Link
            className="link-underline mt-7 inline-block text-[10px] uppercase tracking-[0.15em] sm:hidden"
            href="/shop?sort=newest"
          >
            Discover more
          </Link>
        </div>
      </section>

      <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1440px] gap-10 border-t border-noir/15 pt-12 md:grid-cols-12 md:items-end md:gap-8">
          <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal md:col-span-3">
            The house / A point of view
          </p>
          <div className="md:col-span-9">
            <h2 className="max-w-5xl font-display text-4xl leading-[1.06] tracking-[-0.04em] md:text-6xl lg:text-7xl">
              Well made, well worn, and entirely your own.
            </h2>
            <p className="mt-6 max-w-2xl text-sm font-light leading-7 text-charcoal md:text-base">
              Pixzle Couture brings a measured hand to the modern wardrobe:
              fine cloth, assured proportions and details that reward a closer
              look.
            </p>
            <Link
              className="link-underline mt-6 inline-block text-[10px] uppercase tracking-[0.15em]"
              href="/about"
            >
              Discover the atelier
            </Link>
          </div>
        </div>
      </section>

      <section className="surface-noir bg-noir px-6 py-20 text-pearl md:px-10 md:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-12 md:items-center md:gap-8">
          <div className="md:col-span-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-gold">
              The lookbook / Chapter one
            </p>
            <h2 className="mt-5 font-display text-4xl leading-tight tracking-[-0.04em] md:text-6xl">
              A study in quiet presence.
            </h2>
            <p className="mt-5 max-w-md text-sm font-light leading-7 text-pearl/80">
              Proportion, texture and the considered space between each
              detail.
            </p>
            <Link
              className="link-underline mt-7 inline-block text-[10px] uppercase tracking-[0.15em] text-gold"
              href="/lookbook"
            >
              Enter the lookbook
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:col-span-7">
            <EditorialPlaceholder
              caption="Lookbook / Form and proportion"
              className="aspect-[4/5]"
              inverse
              src={imageSlots.lookbook(1)}
            />
            <EditorialPlaceholder
              caption="Lookbook / Cloth and detail"
              className="aspect-[4/5] sm:mt-16"
              inverse
              sizes="(max-width: 767px) 100vw, 40vw"
              src={imageSlots.lookbook(2)}
            />
          </div>
        </div>
      </section>

      <section className="bg-pearl px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
              Letters from the atelier
            </p>
            <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
              A considered note.
            </h2>
          </div>
          <div className="md:col-span-7">
            <p className="max-w-xl text-sm font-light leading-7 text-charcoal">
              New-season pieces, notes on cloth and occasional news from the
              house.
            </p>
            <NewsletterPreview />
          </div>
        </div>
      </section>
    </>
  );
}

function EditorialPlaceholder({
  caption,
  className,
  inverse = false,
  src,
  priority = false,
  alt = caption,
  sizes = "(max-width: 767px) 100vw, 60vw",
}: {
  caption: string;
  className: string;
  inverse?: boolean;
  src?: string;
  priority?: boolean;
  alt?: string;
  sizes?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border ${
        inverse
          ? "border-gold/30 bg-charcoal text-pearl/80"
          : "border-noir/15 bg-stone text-charcoal"
      } ${className}`}
      aria-label={src ? undefined : `${caption}. Editorial photography placeholder.`}
      role={src ? undefined : "img"}
    >
      {src ? (
        <ImageWithFallback
          alt={alt}
          fallback={
            <div aria-label={`${alt}. Editorial photography placeholder.`} className="absolute inset-0 flex items-center justify-center" role="img">
              <div aria-hidden="true" className={`absolute inset-[6%] border ${inverse ? "border-pearl/15" : "border-noir/15"}`} />
              <div aria-hidden="true" className={`absolute left-1/2 top-[6%] h-[88%] w-px ${inverse ? "bg-gold/25" : "bg-noir/10"}`} />
              <span className="relative px-6 text-center text-[9px] uppercase tracking-[0.16em]">{caption}</span>
            </div>
          }
          priority={priority}
          sizes={sizes}
          src={src}
        />
      ) : (
        <>
          <div aria-hidden="true" className={`absolute inset-[6%] border ${inverse ? "border-pearl/15" : "border-noir/15"}`} />
          <div aria-hidden="true" className={`absolute left-1/2 top-[6%] h-[88%] w-px ${inverse ? "bg-gold/25" : "bg-noir/10"}`} />
          <span className="relative px-6 text-center text-[9px] uppercase tracking-[0.16em]">{caption}</span>
        </>
      )}
    </div>
  );
}
