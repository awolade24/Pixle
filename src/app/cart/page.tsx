import { CartPageContent } from "@/components/cart/cart-page-content";

export const metadata = {
  title: "Your bag",
  description: "Review your selected Pixzle Couture pieces.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <>
      <section className="bg-pearl px-6 pb-10 pt-16 md:px-10 md:pb-14 md:pt-20">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
            Pixzle Couture / Your selection
          </p>
          <h1 className="mt-4 font-display text-5xl tracking-[-0.04em] md:text-7xl">
            The bag
          </h1>
        </div>
      </section>
      <CartPageContent />
    </>
  );
}
