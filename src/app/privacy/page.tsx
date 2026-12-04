import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the Pixzle Couture preview handles checkout and browsing information.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        description="A clear account of the information used by this storefront preview."
        eyebrow="House information / Privacy"
        title="Your information, handled with care."
      />
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[900px] space-y-9 text-sm font-light leading-7 text-charcoal">
          <p className="text-xs text-charcoal">Preview policy / Review with qualified counsel before launch.</p>
          <article>
            <h2 className="font-display text-2xl text-noir">Information you provide</h2>
            <p className="mt-3">Checkout details are used to prepare and fulfill an order. Bespoke and contact notes, along with newsletter sign-ups, are stored in the local preview data directory. Do not enter sensitive personal information in this preview.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Local browser storage</h2>
            <p className="mt-3">The bag and wishlist use browser local storage. Checkout sessions and preview account details use session storage. Order confirmation access tokens are stored in session storage or delivered in a URL fragment; they are not sent as query parameters or referrer values.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Payment information</h2>
            <p className="mt-3">Paystack hosts payment entry. This storefront does not request or store card numbers. Server-side payment verification uses the transaction reference and private server configuration.</p>
          </article>
          <article>
            <h2 className="font-display text-2xl text-noir">Before production</h2>
            <p className="mt-3">Replace local file storage, configure access controls and retention, document the legal business identity and contact route, and confirm the applicable Nigeria Data Protection Act and other privacy obligations with qualified counsel.</p>
          </article>
        </div>
      </section>
    </>
  );
}
