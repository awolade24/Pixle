import type { Metadata } from "next";
import { EnquiryForm } from "@/components/content/enquiry-form";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Bespoke & Made to Measure",
  description:
    "Begin a considered conversation about a bespoke or made-to-measure piece with the Pixzle Couture atelier.",
  openGraph: {
    title: "Bespoke | Pixzle Couture",
    description: "A piece shaped around you, made with the atelier.",
  },
};

export default function BespokePage() {
  return (
    <>
      <PageHero
        description="A personal commission begins with a conversation. Tell us about the piece, the occasion and how you would like it to feel."
        eyebrow="The atelier / Made for you"
        title="A more personal measure."
        tone="noir"
      />
      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-4">
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              Begin a conversation
            </p>
            <h2 className="mt-4 font-display text-3xl">Tell us what you have in mind.</h2>
            <p className="mt-4 text-sm font-light leading-7 text-charcoal">
              The atelier will use your note to understand the occasion,
              preferred cloth and fit. We will follow up to discuss next steps.
            </p>
          </div>
          <div className="md:col-span-8">
            <EnquiryForm kind="bespoke" />
          </div>
        </div>
      </section>
    </>
  );
}
