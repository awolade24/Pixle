import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPlaceholder, PageHero } from "@/components/content/page-hero";
import { imageSlots } from "@/config/images";

export const metadata: Metadata = {
  title: "Lookbook",
  description:
    "An editorial study in considered tailoring, quiet formality and the shape of the modern wardrobe.",
  openGraph: {
    title: "The Lookbook | Pixzle Couture",
    description: "A study in considered dressing from Pixzle Couture.",
  },
};

const frames = [
  {
    title: "The long line",
    caption: "Soft structure / Autumn tailoring",
    tone: "charcoal" as const,
  },
  {
    title: "After hours",
    caption: "Evening cloth / A quieter formality",
    tone: "stone" as const,
  },
  {
    title: "Everyday, considered",
    caption: "Texture and proportion / The daily wardrobe",
    tone: "charcoal" as const,
  },
];

export default function LookbookPage() {
  return (
    <>
      <PageHero
        description="A sequence of silhouettes, textures and quieter moments. The collection is considered as a wardrobe, not a series of occasions."
        eyebrow="The house / Image journal"
        title="A study in considered dressing."
        tone="noir"
      />
      {frames.map((frame, index) => (
        <section
          className={`px-6 py-16 md:px-10 md:py-24 ${
            index === 1 ? "bg-pearl" : "bg-noir text-pearl"
          }`}
          key={frame.title}
        >
          <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-12 md:items-end md:gap-12">
            <div className={`${index === 1 ? "md:order-2" : ""} md:col-span-7`}>
              <EditorialPlaceholder
                className="aspect-[4/5] md:aspect-[5/4]"
                label={frame.caption}
                src={imageSlots.lookbook(index + 1)}
                tone={frame.tone}
              />
            </div>
            <div className={`${index === 1 ? "md:order-1" : ""} md:col-span-5`}>
              <p className={`text-[9px] uppercase tracking-[0.17em] ${index === 1 ? "text-charcoal" : "text-gold"}`}>
                Frame / 0{index + 1}
              </p>
              <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
                {frame.title}
              </h2>
              <p className={`mt-4 text-sm font-light leading-7 ${index === 1 ? "text-charcoal" : "text-pearl/75"}`}>
                {frame.caption}. A measured approach to cloth, movement and
                proportion, made to be worn with ease.
              </p>
            </div>
          </div>
        </section>
      ))}
      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px] border-t border-noir/15 pt-8 md:flex md:items-end md:justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.17em] text-charcoal">
              Explore the wardrobe
            </p>
            <h2 className="mt-3 font-display text-3xl">Pieces for the everyday and beyond.</h2>
          </div>
          <Link className="link-underline mt-6 inline-block text-[9px] uppercase tracking-[0.15em] md:mt-0" href="/shop">
            Discover the collection
          </Link>
        </div>
      </section>
    </>
  );
}
