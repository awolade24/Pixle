"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/catalog/product-card";
import { PageHero } from "@/components/content/page-hero";
import { getProductBySlug } from "@/data/catalog";
import { useBagStore } from "@/store/bag-store";
import type { OrderRecord } from "@/types/checkout";

type PreviewProfile = { email: string };
const profileKey = "pixzle-account-preview";
const confirmationKey = "pixzle-confirmation-session";

export function AccountPageContent() {
  const wishlistSlugs = useBagStore((state) => state.wishlistSlugs);
  const [profile, setProfile] = useState<PreviewProfile | null>(null);
  const [email, setEmail] = useState("");
  const [mode, setMode] = useState<"sign-in" | "create">("sign-in");
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [orderNotice, setOrderNotice] = useState("Checking this browser for a recent order.");

  useEffect(() => {
    const savedProfile = sessionStorage.getItem(profileKey);
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile) as PreviewProfile;
        setProfile(parsed);
        setEmail(parsed.email);
      } catch {
        sessionStorage.removeItem(profileKey);
      }
    }

    const savedConfirmation = sessionStorage.getItem(confirmationKey);
    if (!savedConfirmation) {
      setOrderNotice("No confirmed order is linked to this browser yet.");
      return;
    }
    try {
      const confirmation = JSON.parse(savedConfirmation) as {
        orderNumber: string;
        accessToken: string;
      };
      void fetch(`/api/orders/${encodeURIComponent(confirmation.orderNumber)}`, {
        headers: { "x-order-access-token": confirmation.accessToken },
        cache: "no-store",
      })
        .then(async (response) => {
          const result = (await response.json()) as {
            order?: OrderRecord;
            error?: { message?: string };
          };
          if (!response.ok || !result.order) {
            throw new Error(result.error?.message ?? "Order details are unavailable.");
          }
          setOrder(result.order);
          setOrderNotice("");
        })
        .catch(() => setOrderNotice("Order history is unavailable in this browser."));
    } catch {
      setOrderNotice("Order history is unavailable in this browser.");
    }
  }, []);

  function continuePreview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const preview = { email: email.trim().toLowerCase() };
    sessionStorage.setItem(profileKey, JSON.stringify(preview));
    setProfile(preview);
  }

  const wishlist = wishlistSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((product) => product !== undefined);

  return (
    <>
      <PageHero
        description="A quieter place for your saved pieces and recent orders."
        eyebrow="The private edit"
        title="Your account"
      />
      <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              Account access / Preview
            </p>
            {profile ? (
              <div className="mt-5 border-y border-noir/15 py-6">
                <p className="font-display text-2xl">{profile.email}</p>
                <p className="mt-2 text-sm leading-6 text-charcoal">
                  This preview profile exists only in this browser. No password
                  or identity check is used.
                </p>
                <button
                  className="link-underline mt-5 text-[9px] uppercase tracking-[0.15em]"
                  onClick={() => {
                    sessionStorage.removeItem(profileKey);
                    setProfile(null);
                    setEmail("");
                  }}
                  type="button"
                >
                  Sign out of this preview
                </button>
              </div>
            ) : (
              <>
                <div aria-label="Account action" className="mt-6 flex gap-6" role="group">
                  {(["sign-in", "create"] as const).map((nextMode) => (
                    <button
                      aria-pressed={mode === nextMode}
                      className={`border-b pb-2 text-[9px] uppercase tracking-[0.15em] ${
                        mode === nextMode
                          ? "border-gold text-charcoal"
                          : "border-transparent text-charcoal"
                      }`}
                      key={nextMode}
                      onClick={() => setMode(nextMode)}
                      type="button"
                    >
                      {nextMode === "sign-in" ? "Sign in" : "Create account"}
                    </button>
                  ))}
                </div>
                <form className="mt-6 max-w-md" onSubmit={continuePreview}>
                  <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
                    Email address
                    <input
                      autoComplete="email"
                      className="mt-2 min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      type="email"
                      value={email}
                    />
                  </label>
                  <button className="mt-5 min-h-12 bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold" type="submit">
                    Continue in preview
                  </button>
                  <p className="mt-4 text-xs leading-5 text-charcoal">
                    Account access is a local preview only. Email is kept in
                    this tab; authentication and cross-device order history
                    require an account provider.
                  </p>
                </form>
              </>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="border-b border-noir/15 pb-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
                    Your pieces
                  </p>
                  <h2 className="mt-3 font-display text-3xl">Wishlist</h2>
                </div>
                <Link className="link-underline text-[9px] uppercase tracking-[0.15em]" href="/wishlist">
                  View wishlist
                </Link>
              </div>
              {wishlist.length ? (
                <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                  {wishlist.slice(0, 3).map((product) => (
                    <ProductCard key={product.slug} product={product} />
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm leading-6 text-charcoal">
                  Your saved pieces will be kept here.
                </p>
              )}
            </div>
            <div className="pt-8">
              <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
                Order history / This browser
              </p>
              <h2 className="mt-3 font-display text-3xl">Recent order</h2>
              {order ? (
                <div className="mt-5 border-y border-noir/15 py-5">
                  <p className="font-display text-xl">{order.orderNumber}</p>
                  <p className="mt-2 text-sm text-charcoal">
                    {order.items.length} {order.items.length === 1 ? "piece" : "pieces"} · {order.status}
                  </p>
                  <Link className="link-underline mt-4 inline-block text-[9px] uppercase tracking-[0.15em]" href={`/checkout/confirmation?order=${encodeURIComponent(order.orderNumber)}`}>
                    View confirmation
                  </Link>
                </div>
              ) : (
                <p aria-live="polite" className="mt-5 text-sm leading-6 text-charcoal" role="status">
                  {orderNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
