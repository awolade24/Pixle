import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";

const footerLinks = [
  {
    heading: "Explore",
    links: [
      { label: "Suiting", href: "/shop/suiting" },
      { label: "Shirts", href: "/shop/shirts" },
      { label: "Knitwear", href: "/shop/knitwear" },
      { label: "Lookbook", href: "/lookbook" },
      { label: "The atelier", href: "/about" },
    ],
  },
  {
    heading: "Client care",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Shipping & returns", href: "/shipping-returns" },
      { label: "Fit guide", href: "/fit-guide" },
      { label: "Bespoke", href: "/bespoke" },
      { label: "Questions", href: "/faq" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="surface-noir border-t border-gold bg-noir text-pearl">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 border-b border-gold pb-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link
              aria-label="Pixzle Couture home"
              className="inline-flex min-h-[52px] items-center gap-5"
              href="/"
            >
              <BrandLogo
                className="h-[52px] w-auto"
                color="pearl"
                kind="lockup"
              />
              <BrandLogo
                className="hidden h-8 w-auto sm:block"
                color="gold"
                kind="monogram"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm font-light leading-6 text-pearl/80">
              A private atelier for the considered man.
            </p>
          </div>
          {footerLinks.map((column) => (
            <div className="md:col-span-2" key={column.heading}>
              <h2 className="text-[10px] uppercase tracking-[0.16em] text-gold">
                {column.heading}
              </h2>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      className="link-underline text-sm font-light text-pearl/85"
                      href={link.href}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="md:col-span-3">
            <h2 className="text-[10px] uppercase tracking-[0.16em] text-gold">
              A considered note
            </h2>
            <p className="mt-5 max-w-sm text-sm font-light leading-6 text-pearl/80">
              Notes on cloth, the collection and the atelier.
            </p>
            <Link
              className="link-underline mt-5 inline-block text-[9px] uppercase tracking-[0.15em] text-gold"
              href="/#newsletter"
            >
              Read the considered note
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-5 pt-6 text-[10px] uppercase tracking-[0.12em] text-pearl/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Pixzle Couture</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Link className="link-underline" href="/privacy">
              Privacy
            </Link>
            <Link className="link-underline" href="/terms">
              Terms
            </Link>
            <span>NGN ₦</span>
          </div>
          <p>Instagram &nbsp; Pinterest</p>
        </div>
      </div>
    </footer>
  );
}
