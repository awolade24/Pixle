import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPlaceholder, PageHero } from "@/components/content/page-hero";
import { imageSlots } from "@/config/images";

export const metadata: Metadata = {
  title: "The Atelier",
  description:
    "The Pixzle Couture point of view: precise tailoring, lasting cloth and a considered approach to dressing.",
  openGraph: {
    title: "The Atelier | Pixzle Couture",
    description: "A private atelier for the considered man.",
  },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        description="A private atelier for the considered man. Pixzle Couture brings a measured hand to the modern wardrobe: fine cloth, assured proportions and pieces made to become your own."
        eyebrow="The house / Our point of view"
        title="Well made, well worn, entirely your own."
        tone="noir"
      />
      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-12 md:items-center md:gap-16">
          <div className="md:col-span-6">
            <EditorialPlaceholder
              alt={imageSlots.atelier.alt}
              className="aspect-[4/5]"
              label="The atelier / Hands at work"
              src={imageSlots.atelier.src}
            />
          </div>
          <div className="md:col-span-6">
            <p className="text-[9px] uppercase tracking-[0.17em] text-charcoal">
              A quieter standard
            </p>
            <h2 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
              Considered from the first thread.
            </h2>
            <p className="mt-5 text-sm font-light leading-7 text-charcoal">
              We begin with cloth that rewards a closer look: a balanced hand,
              a surface that catches the light softly, and a weight chosen for
              the way a garment is meant to move. From there, every line has a
              purpose.
            </p>
            <p className="mt-4 text-sm font-light leading-7 text-charcoal">
              The result is not dressing for display. It is a wardrobe with
              quiet character, made to earn its place over time.
            </p>
          </div>
        </div>
      </section>
      <section className="surface-noir bg-noir px-6 py-16 text-pearl md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-3 md:gap-12">
          {[
            ["01 / Cloth", "Natural fibres, chosen for their hand, drape and life."],
            ["02 / Cut", "Proportion and ease, balanced for the man wearing it."],
            ["03 / Care", "A lasting relationship between garment and wearer."],
          ].map(([label, text]) => (
            <article className="border-t border-gold pt-5" key={label}>
              <p className="text-[9px] uppercase tracking-[0.16em] text-gold">{label}</p>
              <p className="mt-4 font-display text-2xl leading-snug">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-pearl px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1440px] md:flex md:items-center md:justify-between">
          <p className="max-w-2xl font-display text-3xl leading-tight">
            For a piece made more personally, begin a conversation with the atelier.
          </p>
          <Link className="mt-6 inline-flex min-h-12 items-center bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold md:mt-0" href="/bespoke">
            Bespoke enquiries
          </Link>
        </div>
      </section>
    </>
  );
}
