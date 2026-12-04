import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Fit Guide",
  description:
    "A considered guide to menswear measurements, garment ease and choosing your Pixzle Couture fit.",
};

const sizes = [
  ["S", "90–96 cm", "76–81 cm"],
  ["M", "96–102 cm", "81–86 cm"],
  ["L", "102–108 cm", "86–91 cm"],
  ["XL", "108–114 cm", "91–97 cm"],
  ["XXL", "114–122 cm", "97–104 cm"],
];

export default function FitGuidePage() {
  return (
    <>
      <PageHero
        description="A good fit is felt before it is noticed. Use these measurements as a starting point, then let the silhouette guide the final choice."
        eyebrow="Client care / Fit"
        title="Find your measure."
      />
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-[1100px]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <caption className="mb-5 text-left text-sm text-charcoal">
                Body measurements / centimetres
              </caption>
              <thead>
                <tr className="border-y border-noir/25 text-[9px] uppercase tracking-[0.15em] text-charcoal">
                  <th className="px-4 py-4 font-normal">Size</th>
                  <th className="px-4 py-4 font-normal">Chest</th>
                  <th className="px-4 py-4 font-normal">Waist</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map(([size, chest, waist]) => (
                  <tr className="border-b border-noir/15 text-sm" key={size}>
                    <th className="px-4 py-4 font-display text-lg font-normal">{size}</th>
                    <td className="px-4 py-4 text-charcoal">{chest}</td>
                    <td className="px-4 py-4 text-charcoal">{waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl text-xs leading-5 text-charcoal">
            Measurements are a guide to body dimensions, not garment dimensions.
            Each piece is cut with its intended ease; refer to the product fit
            notes and ask the atelier when between sizes.
          </p>
        </div>
      </section>
      <section className="surface-noir bg-noir px-6 py-16 text-pearl md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-3 md:gap-12">
          {[
            ["Shoulders", "The seam should sit close to the natural shoulder, without pulling or collapsing."],
            ["Chest", "A clean line should close comfortably, with room to move and no strain across the button."],
            ["Trouser", "The waist should sit securely; the leg should fall cleanly with the break you prefer."],
          ].map(([title, detail]) => (
            <article className="border-t border-gold pt-5" key={title}>
              <h2 className="font-display text-2xl">{title}</h2>
              <p className="mt-3 text-sm font-light leading-7 text-pearl/75">{detail}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-pearl px-6 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-sm text-charcoal">
            Looking for a more personal fit?
          </p>
          <Link className="link-underline mt-3 inline-block text-[9px] uppercase tracking-[0.15em]" href="/bespoke">
            Speak with the atelier
          </Link>
        </div>
      </section>
    </>
  );
}
