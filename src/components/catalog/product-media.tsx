import type { ProductImage } from "@/types/catalog";
import { ImageWithFallback } from "@/components/content/image-with-fallback";

type ProductMediaProps = {
  images: ProductImage[];
  name: string;
};

function ProductLayer({
  image,
  name,
}: {
  image: ProductImage;
  name: string;
}) {
  if (image.src) {
    return (
      <ImageWithFallback
        alt={image.alt}
        fallback={
          <div
            aria-label={`${image.alt}. Photography placeholder.`}
            className="absolute inset-0 flex items-center justify-center bg-stone"
            role="img"
          >
            <div aria-hidden="true" className="absolute inset-[8%] border border-charcoal/15" />
            <div aria-hidden="true" className="absolute left-1/2 top-[8%] h-[84%] w-px bg-charcoal/10" />
            <span className="relative bg-stone px-3 text-center text-[10px] uppercase tracking-[0.16em] text-charcoal">
              {name}
              <span className="mt-2 block text-[9px] tracking-[0.12em] text-charcoal/75">
                {image.caption}
              </span>
            </span>
          </div>
        }
        className="h-full w-full object-cover"
        sizes="(max-width: 767px) 88vw, (max-width: 1279px) 30vw, 22vw"
        src={image.src}
      />
    );
  }

  return (
    <div
      aria-label={`${image.alt}. Photography placeholder.`}
      className="absolute inset-0 flex items-center justify-center bg-stone"
      role="img"
    >
      <div aria-hidden="true" className="absolute inset-[8%] border border-charcoal/15" />
      <div aria-hidden="true" className="absolute left-1/2 top-[8%] h-[84%] w-px bg-charcoal/10" />
      <span className="relative bg-stone px-3 text-center text-[10px] uppercase tracking-[0.16em] text-charcoal">
        {name}<span className="mt-2 block text-[9px] tracking-[0.12em] text-charcoal/75">{image.caption}</span>
      </span>
    </div>
  );
}

export function ProductMedia({ images, name }: ProductMediaProps) {
  const primary = images[0];
  const secondary = images[1];

  return (
    <div className="product-media group relative aspect-[4/5] overflow-hidden bg-stone">
      {primary && (
        <div className="product-media-primary absolute inset-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-0">
          <ProductLayer image={primary} name={name} />
        </div>
      )}
      {secondary && (
        <div className="absolute inset-0 scale-100 opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100">
          <ProductLayer image={secondary} name={name} />
        </div>
      )}
      {!secondary && !primary && (
        <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-[0.14em] text-charcoal">
          Studio image
        </div>
      )}
    </div>
  );
}
