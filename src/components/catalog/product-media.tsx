import Image from "next/image";
import type { ProductImage } from "@/types/catalog";

type ProductMediaProps = {
  images: ProductImage[];
  name: string;
  priority?: boolean;
};

function ProductLayer({
  image,
  name,
  priority,
}: {
  image: ProductImage;
  name: string;
  priority: boolean;
}) {
  if (image.src) {
    return (
      <Image
        alt={image.alt}
        className="h-full w-full object-cover"
        fill
        priority={priority}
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
      <div
        aria-hidden="true"
        className="absolute inset-[8%] border border-charcoal/15"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[8%] h-[84%] w-px bg-charcoal/10"
      />
      <span
        aria-hidden="true"
        className="relative bg-stone px-3 text-center text-[10px] uppercase tracking-[0.16em] text-charcoal"
      >
        {name}
        <span className="mt-2 block text-[9px] tracking-[0.12em] text-charcoal/75">
          {image.caption}
        </span>
      </span>
    </div>
  );
}

export function ProductMedia({ images, name, priority = false }: ProductMediaProps) {
  const primary = images[0];
  const secondary = images[1];

  return (
    <div className="product-media group relative aspect-[4/5] overflow-hidden bg-stone">
      {primary && (
        <div className="product-media-primary absolute inset-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-0">
          <ProductLayer image={primary} name={name} priority={priority} />
        </div>
      )}
      {secondary && (
        <div className="absolute inset-0 scale-100 opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100">
          <ProductLayer image={secondary} name={name} priority={false} />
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
