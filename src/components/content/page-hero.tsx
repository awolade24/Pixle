import { ImageWithFallback } from "@/components/content/image-with-fallback";

export function PageHero({
  eyebrow,
  title,
  description,
  tone = "pearl",
}: {
  eyebrow: string;
  title: string;
  description: string;
  tone?: "pearl" | "noir";
}) {
  const dark = tone === "noir";
  return (
    <section
      className={`${
        dark ? "surface-noir bg-noir text-pearl" : "bg-pearl text-noir"
      } px-6 pb-16 pt-16 md:px-10 md:pb-24 md:pt-24`}
    >
      <div className="mx-auto max-w-[1440px]">
        <p
          className={`text-[9px] uppercase tracking-[0.18em] ${
            dark ? "text-gold" : "text-charcoal"
          }`}
        >
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-5xl font-display text-5xl leading-[0.98] tracking-[-0.045em] md:text-7xl">
          {title}
        </h1>
        <div className="mt-7 h-px w-16 bg-gold" />
        <p
          className={`mt-6 max-w-2xl text-sm font-light leading-7 md:text-base ${
            dark ? "text-pearl/80" : "text-charcoal"
          }`}
        >
          {description}
        </p>
      </div>
    </section>
  );
}

export function EditorialPlaceholder({
  label,
  className = "",
  tone = "stone",
  src,
  alt = label,
  priority = false,
  sizes = "(max-width: 767px) 100vw, 60vw",
}: {
  label: string;
  className?: string;
  tone?: "stone" | "charcoal";
  src?: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const dark = tone === "charcoal";
  return (
    <div
      className={`relative flex min-h-80 items-center justify-center overflow-hidden ${
        dark ? "bg-charcoal text-pearl" : "bg-stone text-charcoal"
      } ${className}`}
      aria-label={src ? undefined : `${label}. Editorial photography placeholder.`}
      role={src ? undefined : "img"}
    >
      {src ? (
        <ImageWithFallback
          alt={alt}
          fallback={
            <div aria-label={`${alt}. Editorial photography placeholder.`} className="absolute inset-0 flex items-center justify-center" role="img">
              <div aria-hidden="true" className={`absolute inset-[6%] border ${dark ? "border-pearl/20" : "border-noir/15"}`} />
              <div aria-hidden="true" className={`absolute left-1/2 top-[6%] h-[88%] w-px ${dark ? "bg-pearl/10" : "bg-noir/10"}`} />
              <span className="relative max-w-[80%] text-center text-[9px] uppercase tracking-[0.18em]">{label}</span>
            </div>
          }
          priority={priority}
          sizes={sizes}
          src={src}
        />
      ) : (
        <>
          <div aria-hidden="true" className={`absolute inset-[6%] border ${dark ? "border-pearl/20" : "border-noir/15"}`} />
          <div aria-hidden="true" className={`absolute left-1/2 top-[6%] h-[88%] w-px ${dark ? "bg-pearl/10" : "bg-noir/10"}`} />
          <span className="relative max-w-[80%] text-center text-[9px] uppercase tracking-[0.18em]">{label}</span>
        </>
      )}
    </div>
  );
}
