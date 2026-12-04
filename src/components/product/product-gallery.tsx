"use client";

import { useRef, useState } from "react";
import { ImageWithFallback } from "@/components/content/image-with-fallback";
import type { ProductImage } from "@/types/catalog";

function GalleryFrame({
  image,
  name,
  zoomed = false,
  onZoom,
}: {
  image: ProductImage;
  name: string;
  zoomed?: boolean;
  onZoom?: () => void;
}) {
  return (
    <button
      aria-label={zoomed ? `Zoom out of ${image.caption}` : `Zoom in on ${image.caption}`}
      className={`relative block aspect-[4/5] w-full overflow-hidden bg-stone text-left ${
        onZoom ? "cursor-zoom-in" : "cursor-default"
      }`}
      onClick={onZoom}
      type="button"
    >
      {image.src ? (
        <ImageWithFallback
          alt={image.alt}
          className={`object-cover transition-transform duration-500 ${zoomed ? "scale-150 cursor-zoom-out" : "scale-100"}`}
          fallback={
            <>
              <div aria-hidden="true" className={`absolute inset-[8%] border transition-transform duration-500 ${zoomed ? "scale-125 border-charcoal/25" : "border-charcoal/15"}`} />
              <div aria-hidden="true" className="absolute left-1/2 top-[8%] h-[84%] w-px bg-charcoal/10" />
              <span aria-label={`${image.alt}. Photography placeholder.`} className="absolute inset-0 flex flex-col items-center justify-center bg-stone px-8 text-center text-[10px] uppercase tracking-[0.16em] text-charcoal" role="img">
                {name}
                <span className="mt-3 text-[9px] tracking-[0.12em]">{image.caption}</span>
              </span>
            </>
          }
          sizes="(max-width: 767px) 100vw, 58vw"
          src={image.src}
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className={`absolute inset-[8%] border transition-transform duration-500 ${
              zoomed ? "scale-125 border-charcoal/25" : "border-charcoal/15"
            }`}
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[8%] h-[84%] w-px bg-charcoal/10"
          />
          <span
            aria-label={`${image.alt}. Photography placeholder.`}
            className="absolute inset-0 flex flex-col items-center justify-center bg-stone px-8 text-center text-[10px] uppercase tracking-[0.16em] text-charcoal"
            role="img"
          >
            {name}
            <span className="mt-3 text-[9px] tracking-[0.12em]">
              {image.caption}
            </span>
          </span>
        </>
      )}
    </button>
  );
}

export function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const mobileGallery = useRef<HTMLDivElement>(null);

  if (images.length === 0) return null;

  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div className="min-w-0">
      <div
        aria-label={`${name} product images. Swipe to view additional images.`}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain md:hidden"
        onScroll={(event) => {
          const element = event.currentTarget;
          const nextIndex = Math.round(element.scrollLeft / element.clientWidth);
          if (nextIndex !== activeIndex) setActiveIndex(nextIndex);
        }}
        ref={mobileGallery}
        role="region"
      >
        {images.map((image) => (
          <div className="w-full shrink-0 snap-center" key={image.caption}>
            <GalleryFrame image={image} name={name} />
          </div>
        ))}
      </div>

      <div className="hidden grid-cols-[76px_1fr] gap-4 md:grid lg:grid-cols-[88px_1fr] lg:gap-6">
        <div className="flex flex-col gap-3">
          {images.map((image, index) => (
            <button
              aria-current={index === activeIndex ? "true" : undefined}
              aria-label={`View ${image.caption}`}
              className={`relative aspect-[4/5] overflow-hidden border bg-stone ${
                index === activeIndex ? "border-noir" : "border-transparent"
              }`}
              key={image.caption}
              onClick={() => {
                setActiveIndex(index);
                setIsZoomed(false);
              }}
              type="button"
            >
              {image.src ? (
                <ImageWithFallback
                  alt=""
                  className="object-cover"
                  fallback={<span aria-hidden="true" className="absolute inset-2 border border-charcoal/20" />}
                  sizes="88px"
                  src={image.src}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute inset-2 border border-charcoal/20"
                />
              )}
            </button>
          ))}
        </div>
        <GalleryFrame
          image={activeImage}
          name={name}
          onZoom={() => setIsZoomed(!isZoomed)}
          zoomed={isZoomed}
        />
      </div>

      <div
        aria-label={`Image ${activeIndex + 1} of ${images.length}`}
        className="mt-3 flex justify-center gap-2 md:hidden"
        role="status"
      >
        {images.map((image, index) => (
          <button
            aria-label={`Show image ${index + 1}: ${image.caption}`}
            aria-pressed={index === activeIndex}
            className={`h-1 w-6 ${
              index === activeIndex ? "bg-noir" : "bg-noir/20"
            }`}
            key={image.caption}
            onClick={() => {
              const gallery = mobileGallery.current;
              if (!gallery) return;
              gallery.scrollTo({
                left: index * gallery.clientWidth,
                behavior: "smooth",
              });
            }}
            type="button"
          />
        ))}
      </div>
      <p className="mt-3 hidden text-center text-[9px] uppercase tracking-[0.14em] text-charcoal md:block">
        Select an image to view / Select the image to zoom
      </p>
    </div>
  );
}
