"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, UserRound, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useBagStore } from "@/store/bag-store";

const navigation = [
  { label: "Suiting", href: "/shop/suiting" },
  { label: "Shirts", href: "/shop/shirts" },
  { label: "Knitwear", href: "/shop/knitwear" },
  { label: "Outerwear", href: "/shop/outerwear" },
  { label: "Accessories", href: "/shop/accessories" },
  { label: "Lookbook", href: "/lookbook" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isNoirSurface = isHome;
  const logoColor = isNoirSurface ? "pearl" : "noir";
  const bagCount = useBagStore((state) =>
    state.hasHydrated
      ? state.items.reduce((total, item) => total + item.quantity, 0)
      : 0,
  );
  const openCart = useBagStore((state) => state.openCart);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          isHome ? "-mb-20 md:-mb-[88px]" : ""
        } ${
          isNoirSurface
            ? isScrolled
              ? "surface-noir border-gold bg-noir"
              : "surface-noir border-transparent bg-transparent"
            : `border-transparent bg-pearl ${
                isScrolled ? "border-gold" : ""
              }`
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:h-[88px] md:px-10">
          <button
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className={`inline-flex min-h-11 min-w-11 items-center justify-start lg:hidden ${
              isNoirSurface ? "text-pearl" : "text-noir"
            }`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            type="button"
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>

          <Link
            aria-label="Pixzle Couture home"
            className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center lg:static lg:translate-x-0"
            href="/"
          >
            <BrandLogo
              className="h-10 w-auto md:hidden"
              color={logoColor}
              kind="monogram"
            />
            <BrandLogo
              className={`${isScrolled ? "hidden" : "hidden md:block"} h-[52px] min-h-10 w-auto`}
              color={logoColor}
              kind="lockup"
            />
            <BrandLogo
              className={`${isScrolled ? "hidden md:block" : "hidden"} h-10 min-h-8 w-auto`}
              color={logoColor}
              kind="monogram"
            />
          </Link>

          <nav
            aria-label="Main navigation"
            className={`hidden items-center gap-6 lg:flex ${
              isNoirSurface ? "text-pearl" : "text-noir"
            }`}
          >
            {navigation.map((item) => (
              <Link
                className="link-underline text-[10px] uppercase tracking-[0.15em]"
                href={item.href}
                key={item.label}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div
            className={`flex items-center gap-2 md:gap-4 ${
              isNoirSurface ? "text-pearl" : "text-noir"
            }`}
          >
            <Link
              aria-label="Search"
              className="inline-flex min-h-11 min-w-10 items-center justify-center"
              href="/search"
            >
              <Search aria-hidden="true" size={18} strokeWidth={1.3} />
            </Link>
            <Link
              aria-label="Account"
              className="hidden min-h-11 min-w-10 items-center justify-center md:inline-flex"
              href="/account"
            >
              <UserRound aria-hidden="true" size={18} strokeWidth={1.3} />
            </Link>
            <button
              aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
              className="inline-flex min-h-11 min-w-10 items-center justify-center text-xs"
              onClick={openCart}
              type="button"
            >
              Bag ({bagCount})
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="surface-noir fixed inset-0 z-30 flex flex-col justify-center bg-noir px-8 pt-20 text-pearl lg:hidden"
        >
          <ul className="space-y-6">
            {navigation.map((item, index) => (
              <li key={item.label}>
                <Link
                  className="font-display text-4xl tracking-[-0.03em]"
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  style={{ transitionDelay: `${index * 40}ms` }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-8">
              <Link
                className="text-xs uppercase tracking-[0.15em]"
                href="/account"
                onClick={() => setIsMenuOpen(false)}
              >
                Account
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
