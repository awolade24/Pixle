import type { Metadata } from "next";
import { EnquiryForm } from "@/components/content/enquiry-form";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the Pixzle Couture client care team.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        description="For a question about a piece, an order or the atelier, leave us a note and we will respond with care."
        eyebrow="Client care / Contact"
        title="We are here to help."
      />
      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-4">
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">Client care</p>
            <h2 className="mt-4 font-display text-3xl">A direct note.</h2>
            <p className="mt-4 text-sm font-light leading-7 text-charcoal">
              For order questions, include your order number in the subject.
              For a personal fitting, the bespoke team will take it from there.
            </p>
          </div>
          <div className="md:col-span-8">
            <EnquiryForm kind="contact" />
          </div>
        </div>
      </section>
    </>
  );
}
