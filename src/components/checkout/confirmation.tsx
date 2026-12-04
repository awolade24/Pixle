"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/currency";
import { useBagStore } from "@/store/bag-store";
import type { OrderRecord } from "@/types/checkout";

type CheckoutSession = {
  contact?: { email: string; phone: string };
  delivery?: OrderRecord["delivery"];
  idempotencyKey?: string;
  order?: { orderNumber: string };
  accessToken?: string;
};

const sessionKey = "pixzle-checkout-session";
const confirmationKey = "pixzle-confirmation-session";

export function CheckoutConfirmation() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? "";
  const orderNumber = params.get("order") ?? "";
  const clearBag = useBagStore((state) => state.clearBag);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function confirm() {
      try {
        const saved = sessionStorage.getItem(sessionKey);
        const session = saved ? (JSON.parse(saved) as CheckoutSession) : null;
        const previousConfirmation = sessionStorage.getItem(confirmationKey);
        const confirmation = previousConfirmation
          ? (JSON.parse(previousConfirmation) as {
              orderNumber: string;
              accessToken: string;
            })
          : null;
        const fragmentToken =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.hash.slice(1)).get("accessToken")
            : null;
        const expectedOrder =
          orderNumber ||
          session?.order?.orderNumber ||
          confirmation?.orderNumber;
        const sessionMatchesOrder =
          Boolean(expectedOrder) &&
          session !== null &&
          session.order?.orderNumber === expectedOrder &&
          Boolean(session.accessToken);
        const token = sessionMatchesOrder
          ? session.accessToken
          : confirmation !== null && confirmation.orderNumber === expectedOrder
            ? confirmation.accessToken
            : fragmentToken ?? undefined;
        if (!token || !expectedOrder) {
          throw new Error(
            "This confirmation could not be matched to your checkout. Your bag has not been cleared.",
          );
        }
        if (fragmentToken && expectedOrder) {
          sessionStorage.setItem(
            confirmationKey,
            JSON.stringify({ orderNumber: expectedOrder, accessToken: token }),
          );
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`,
          );
        }

        let response: Response;
        if (reference) {
          response = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reference, accessToken: token }),
          });
        } else {
          response = await fetch(
            `/api/orders/${encodeURIComponent(expectedOrder)}`,
            { headers: { "x-order-access-token": token }, cache: "no-store" },
          );
        }
        const result = (await response.json()) as {
          order?: OrderRecord;
          error?: { message?: string };
        };
        if (!response.ok || !result.order || result.order.status !== "paid") {
          throw new Error(
            result.error?.message ??
              "Payment has not been confirmed. Your bag is still here; please contact the atelier if you have been charged.",
          );
        }
        if (result.order.orderNumber !== expectedOrder) {
          throw new Error(
            "The payment reference does not match your order. Your bag has not been cleared.",
          );
        }
        if (active) {
          setOrder(result.order);
          if (session?.accessToken && sessionMatchesOrder) {
            sessionStorage.setItem(
              confirmationKey,
              JSON.stringify({
                orderNumber: expectedOrder,
                accessToken: session.accessToken,
              }),
            );
            sessionStorage.setItem(
              sessionKey,
              JSON.stringify({
                ...session,
                idempotencyKey: crypto.randomUUID(),
                order: undefined,
                accessToken: undefined,
              }),
            );
            clearBag();
          }
        }
      } catch (confirmationError) {
        if (active) {
          setError(
            confirmationError instanceof Error
              ? confirmationError.message
              : "Payment could not be confirmed. Your bag has not been cleared.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void confirm();
    return () => {
      active = false;
    };
  }, [clearBag, orderNumber, reference]);

  if (loading) {
    return (
      <section
        aria-label="Verifying payment"
        className="min-h-[45vh] animate-pulse bg-pearl"
        role="status"
      >
        <span className="sr-only">Verifying your payment</span>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-3xl border-y border-noir/15 py-14">
          <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
            Payment not confirmed
          </p>
          <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] md:text-5xl">
            Your bag is still here.
          </h1>
          <p className="mt-4 max-w-xl text-sm font-light leading-6 text-charcoal" role="alert">
            {error}
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              className="inline-flex min-h-12 items-center bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold"
              href="/cart"
            >
              Return to bag
            </Link>
            <Link
              className="inline-flex min-h-12 items-center border border-noir/25 px-6 text-[9px] uppercase tracking-[0.15em]"
              href="/checkout"
            >
              Return to checkout
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-3xl border-y border-noir/15 py-12 md:py-16">
        <ol
          aria-label="Checkout progress"
          className="grid grid-cols-4 border-y border-noir/15"
        >
          {["Contact", "Delivery", "Payment", "Confirmation"].map((label, index) => (
            <li
              aria-current={index === 3 ? "step" : undefined}
              className={`border-b py-4 text-center text-[8px] uppercase tracking-[0.12em] sm:text-[10px] ${
                index === 3
                  ? "border-old-gold text-noir"
                  : "border-transparent text-charcoal"
              }`}
              key={label}
            >
              <span className="mr-1 hidden sm:inline">{`0${index + 1}`}</span>
              {label}
            </li>
          ))}
        </ol>
        <p className="mt-10 text-[9px] uppercase tracking-[0.16em] text-charcoal">
          Payment verified
        </p>
        <h1 className="mt-3 font-display text-5xl tracking-[-0.04em] md:text-6xl">
          Thank you.
        </h1>
        <p className="mt-4 text-sm font-light leading-6 text-charcoal">
          Your order is confirmed. A confirmation is on its way to{" "}
          <span className="font-medium text-noir">{order.contact.email}</span>.
        </p>
        <div className="mt-8 border border-noir/15 p-5 sm:p-7">
          <div className="flex flex-wrap justify-between gap-3 border-b border-noir/15 pb-5">
            <div>
              <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
                Order number
              </p>
              <p className="mt-2 font-display text-2xl">{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
                Total paid
              </p>
              <p className="mt-2 font-display text-2xl">{formatPrice(order.total)}</p>
            </div>
          </div>
          <div className="space-y-5 py-6">
            {order.items.map((item, index) => (
              <div
                className="flex justify-between gap-5"
                key={`${item.productSlug}-${index}`}
              >
                <div>
                  <p className="font-display text-xl">{item.name}</p>
                  <p className="mt-1 text-xs leading-5 text-charcoal">
                    {item.size}
                    {item.length ? ` / ${item.length}` : ""} · {item.fit} fit ·{" "}
                    {item.color} · Quantity {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 font-display">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-noir/15 pt-5">
            <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
              Delivery to
            </p>
            <p className="mt-2 text-sm leading-6">
              {order.delivery.fullName}
              <br />
              {order.delivery.address}
              <br />
              {order.delivery.city}, {order.delivery.state}
            </p>
          </div>
        </div>
        <div className="mt-7 border-l-2 border-old-gold px-4 py-2">
          <p className="text-[9px] uppercase tracking-[0.15em]">Next steps</p>
          <p className="mt-2 text-sm font-light leading-6 text-charcoal">
            The atelier will prepare your pieces and share delivery updates by
            email and phone. Keep your order number for reference.
          </p>
        </div>
        <Link
          className="mt-8 inline-flex min-h-12 items-center bg-noir px-7 text-[9px] uppercase tracking-[0.15em] text-gold"
          href="/shop"
        >
          Continue exploring
        </Link>
      </div>
    </section>
  );
}
