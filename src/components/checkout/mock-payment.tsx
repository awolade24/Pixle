"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/currency";
import { useBagStore } from "@/store/bag-store";
import type { OrderLine } from "@/types/checkout";

type CheckoutSession = {
  order?: {
    orderNumber: string;
    items: OrderLine[];
    subtotal: number;
    deliveryFee: number;
    total: number;
  };
  accessToken?: string;
  idempotencyKey: string;
};

const sessionKey = "pixzle-checkout-session";

export function MockPayment() {
  const router = useRouter();
  const params = useSearchParams();
  const orderNumber = params.get("order") ?? "";
  const clearBag = useBagStore((state) => state.clearBag);
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [outcome, setOutcome] = useState("");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      setSession(saved ? (JSON.parse(saved) as CheckoutSession) : null);
    } catch {
      setSession(null);
    }
    const result = params.get("result");
    if (result === "failure") {
      setOutcome("Payment was not completed. Your bag is still here when you are ready.");
    } else if (result === "cancel") {
      setOutcome("Payment was cancelled. Your bag is still here when you are ready.");
    }
  }, [params]);

  async function chooseOutcome(nextOutcome: "success" | "failure" | "cancel") {
    if (isSubmitting || !session?.accessToken || !orderNumber) return;
    setIsSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/payments/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          accessToken: session.accessToken,
          outcome: nextOutcome,
        }),
      });
      const result = (await response.json()) as {
        status?: string;
        message?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        setMessage(
          result.error?.message ??
            "The test payment could not be completed. Please try again.",
        );
        return;
      }
      if (result.status === "paid") {
        clearBag();
        router.replace(
          `/checkout/confirmation?order=${encodeURIComponent(orderNumber)}`,
        );
      } else {
        router.replace(
          `/checkout/mock?order=${encodeURIComponent(orderNumber)}&result=${nextOutcome === "cancel" ? "cancel" : "failure"}`,
        );
      }
    } catch {
      setMessage("The payment service could not be reached. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function startAgain() {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      if (saved) {
        const next = JSON.parse(saved) as CheckoutSession;
        next.order = undefined;
        next.accessToken = undefined;
        next.idempotencyKey = crypto.randomUUID();
        sessionStorage.setItem(sessionKey, JSON.stringify(next));
      }
    } catch {
      setMessage("Your checkout session could not be reset. Return to your bag to continue.");
      return;
    }
    router.push("/checkout");
  }

  if (!session) {
    return (
      <section className="min-h-72 animate-pulse bg-pearl" aria-label="Loading test payment" />
    );
  }
  if (!session.order || session.order.orderNumber !== orderNumber || !session.accessToken) {
    return (
      <section className="bg-pearl px-6 py-20 md:px-10">
        <div className="mx-auto max-w-2xl border-y border-noir/15 py-14 text-center">
          <h1 className="font-display text-4xl">This payment session is not available.</h1>
          <p className="mt-4 text-sm font-light text-charcoal">
            Return to checkout to prepare your order again.
          </p>
          <Link
            className="mt-7 inline-flex min-h-12 items-center bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold"
            href="/checkout"
          >
            Return to checkout
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-3xl border-y border-noir/15 py-10 md:py-14">
        <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
          Test mode · no live payment will be taken
        </p>
        <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
          Complete test payment
        </h1>
        <p className="mt-3 text-sm font-light text-charcoal">
          Order {session.order.orderNumber}
        </p>
        <div className="mt-8 border border-noir/15 p-5 sm:p-7">
          <div className="space-y-4">
            {session.order.items.map((item, index) => (
              <div
                className="flex justify-between gap-5 border-b border-noir/10 pb-4 last:border-0 last:pb-0"
                key={`${item.productSlug}-${index}`}
              >
                <div>
                  <p className="font-display text-xl">{item.name}</p>
                  <p className="mt-1 text-xs text-charcoal">
                    {item.size} · {item.fit} fit · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <p className="font-display">{formatPrice(item.unitPrice * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-noir/15 pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-charcoal">Subtotal</span>
              <span>{formatPrice(session.order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal">Delivery</span>
              <span>
                {session.order.deliveryFee === 0
                  ? "Complimentary"
                  : formatPrice(session.order.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-noir/15 pt-4">
              <span className="text-[9px] uppercase tracking-[0.15em]">Total · NGN</span>
              <span className="font-display text-2xl">
                {formatPrice(session.order.total)}
              </span>
            </div>
          </div>
        </div>
        {outcome ? (
          <div className="mt-6 border-l-2 border-old-gold bg-stone/30 px-4 py-3 text-sm text-charcoal" role="status">
            {outcome}
          </div>
        ) : null}
        {message ? (
          <div className="mt-6 border-l-2 border-old-gold bg-stone/30 px-4 py-3 text-sm text-charcoal" role="alert">
            {message}
          </div>
        ) : null}
        {outcome ? (
          <div className="mt-7 flex flex-wrap gap-4">
            <button
              className="min-h-12 bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold"
              onClick={startAgain}
              type="button"
            >
              Return to checkout
            </button>
            <Link
              className="inline-flex min-h-12 items-center border border-noir/25 px-6 text-[9px] uppercase tracking-[0.15em]"
              href="/cart"
            >
              Return to bag
            </Link>
          </div>
        ) : (
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              className="min-h-12 bg-noir px-5 text-[9px] uppercase tracking-[0.12em] text-gold disabled:opacity-60"
              disabled={isSubmitting}
              onClick={() => chooseOutcome("success")}
              type="button"
            >
              {isSubmitting ? "Please wait" : "Simulate success"}
            </button>
            <button
              className="min-h-12 border border-noir/25 px-5 text-[9px] uppercase tracking-[0.12em] disabled:opacity-60"
              disabled={isSubmitting}
              onClick={() => chooseOutcome("failure")}
              type="button"
            >
              Simulate failure
            </button>
            <button
              className="min-h-12 border border-noir/25 px-5 text-[9px] uppercase tracking-[0.12em] disabled:opacity-60"
              disabled={isSubmitting}
              onClick={() => chooseOutcome("cancel")}
              type="button"
            >
              Cancel payment
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
