import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers to common questions about Pixzle Couture pieces, fit, orders and bespoke work.",
};

const questions = [
  ["How should I choose my size?", "Start with the measurements in our fit guide, then read the fit notes on the individual piece. If you are between sizes, the atelier can help you decide."],
  ["Can I request a made-to-measure piece?", "Yes. Share the piece and occasion you have in mind through our bespoke enquiry form. The atelier will follow up to discuss cloth, fit and next steps."],
  ["When will my order arrive?", "Delivery timing is confirmed with the client care team. The preview checkout currently calculates delivery fees but does not publish an estimated delivery window."],
  ["How do I care for my garment?", "Follow the care instructions on the product page and garment label. Natural fibres benefit from airing between wears and careful storage."],
  ["How can I ask about an order?", "Use the contact form and include your order number. Keep your order confirmation link private; it contains access to your order details."],
];

export default function FAQPage() {
  return (
    <>
      <PageHero
        description="A few useful notes on choosing, caring for and commissioning a piece."
        eyebrow="Client care / Questions"
        title="A considered answer."
      />
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[960px]">
          {questions.map(([question, answer]) => (
            <details className="group border-b border-noir/15 py-5 first:border-t" key={question}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl md:text-2xl">
                {question}
                <span aria-hidden="true" className="text-old-gold">+</span>
              </summary>
              <p className="max-w-3xl pb-2 pt-4 text-sm font-light leading-7 text-charcoal">{answer}</p>
            </details>
          ))}
          <Link className="link-underline mt-9 inline-block text-[9px] uppercase tracking-[0.15em]" href="/contact">
            Ask the atelier
          </Link>
        </div>
      </section>
    </>
  );
}
