"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDeliveryFee, nigerianStates } from "@/config/delivery";
import { getProductBySlug } from "@/data/catalog";
import { formatPrice } from "@/lib/currency";
import {
  validateContact,
  validateDelivery,
} from "@/lib/checkout-validation";
import { useBagStore, type BagItem } from "@/store/bag-store";
import type {
  ContactDetails,
  DeliveryDetails,
  OrderLine,
} from "@/types/checkout";
import type { NigerianState } from "@/config/delivery";

type CheckoutStep = 1 | 2 | 3;
type FieldErrors = Record<string, string>;
type CreatedOrder = {
  orderNumber: string;
  reference: string;
  status: string;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  expiresAt: string;
};
type CheckoutSession = {
  contact: ContactDetails;
  delivery: DeliveryDetails;
  idempotencyKey: string;
  order?: CreatedOrder;
  accessToken?: string;
};

const sessionKey = "pixzle-checkout-session";

function readSession(): CheckoutSession | null {
  try {
    const value = sessionStorage.getItem(sessionKey);
    return value ? (JSON.parse(value) as CheckoutSession) : null;
  } catch {
    return null;
  }
}

function saveSession(value: CheckoutSession) {
  sessionStorage.setItem(sessionKey, JSON.stringify(value));
}

function createIdempotencyKey() {
  return crypto.randomUUID();
}

const steps = ["Contact", "Delivery", "Payment", "Confirmation"];

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label
        className="mb-2 block text-[9px] uppercase tracking-[0.15em] text-charcoal"
        htmlFor={id}
      >
        {label}
      </label>
      {children}
      {error ? (
        <p
          className="mt-2 text-xs leading-5 text-charcoal"
          id={errorId}
          role="status"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

const fieldClass =
  "min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm text-noir placeholder:text-charcoal focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir";

function ErrorSummary({ message }: { message: string }) {
  return (
    <div
      className="border-l-2 border-old-gold bg-stone/30 px-4 py-3 text-sm leading-6 text-charcoal"
      role="alert"
    >
      {message}
    </div>
  );
}

function OrderSummary({
  items,
  subtotal,
  deliveryState,
}: {
  items: BagItem[];
  subtotal: number;
  deliveryState: NigerianState;
}) {
  const fee = getDeliveryFee(deliveryState, subtotal);
  return (
    <div>
      <div className="space-y-5">
        {items.map((item) => {
          const product = getProductBySlug(item.productSlug);
          if (!product) return null;
          return (
            <div className="flex justify-between gap-4" key={item.key}>
              <div className="min-w-0">
                <p className="font-display text-lg leading-6">{product.name}</p>
                <p className="mt-1 text-xs font-light leading-5 text-charcoal">
                  {item.size}
                  {item.length ? ` / ${item.length}` : ""} · {item.fit} fit ·{" "}
                  {item.color}
                  <br />
                  Quantity {item.quantity}
                </p>
              </div>
              <p className="shrink-0 font-display text-base">
                {formatPrice(product.price * item.quantity)}
              </p>
            </div>
          );
        })}
      </div>
      <div className="mt-6 space-y-3 border-t border-noir/15 pt-5 text-sm">
        <div className="flex justify-between">
          <span className="text-charcoal">Subtotal</span>
          <span className="font-display">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-charcoal">Delivery</span>
          <span>{fee === 0 ? "Complimentary" : formatPrice(fee)}</span>
        </div>
        <div className="flex justify-between border-t border-noir/15 pt-4">
          <span className="text-[9px] uppercase tracking-[0.15em]">Total · NGN</span>
          <span className="font-display text-2xl">
            {formatPrice(subtotal + fee)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CheckoutFlow() {
  const router = useRouter();
  const items = useBagStore((state) => state.items);
  const hasHydrated = useBagStore((state) => state.hasHydrated);
  const [step, setStep] = useState<CheckoutStep>(1);
  const [contact, setContact] = useState<ContactDetails>({
    email: "",
    phone: "",
  });
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    fullName: "",
    address: "",
    city: "",
    state: "Lagos",
    notes: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [testMode, setTestMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hydratedSession, setHydratedSession] = useState(false);
  const [session, setSession] = useState<CheckoutSession>({
    contact: { email: "", phone: "" },
    delivery: {
      fullName: "",
      address: "",
      city: "",
      state: "Lagos",
      notes: "",
    },
    idempotencyKey: "",
  });
  const submitting = useRef(false);

  const subtotal = useMemo(
    () =>
      items.reduce((total, item) => {
        const product = getProductBySlug(item.productSlug);
        return total + (product?.price ?? 0) * item.quantity;
      }, 0),
    [items],
  );

  useEffect(() => {
    const saved = readSession();
    if (saved) {
      setSession(saved);
      setContact(saved.contact);
      setDelivery(saved.delivery);
    }
    setHydratedSession(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/payments/mode", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Payment configuration could not be confirmed.");
        }
        return (await response.json()) as { testMode?: boolean };
      })
      .then((mode) => {
        if (active) setTestMode(Boolean(mode.testMode));
      })
      .catch(() => {
        if (active) {
          setNotice("Payment configuration could not be confirmed. Please try again shortly.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydratedSession) return;
    const previous = readSession() ?? {
      contact: { email: "", phone: "" },
      delivery: {
        fullName: "",
        address: "",
        city: "",
        state: "Lagos" as NigerianState,
        notes: "",
      },
      idempotencyKey: "",
    };
    const nextSession = {
      ...previous,
      contact,
      delivery,
    };
    setSession(nextSession);
    saveSession(nextSession);
  }, [contact, delivery, hydratedSession]);

  useEffect(() => {
    if (hasHydrated && hydratedSession && items.length === 0) {
      router.replace("/cart");
    }
  }, [hasHydrated, hydratedSession, items.length, router]);

  function validateCurrentStep() {
    const focusFirstError = (nextErrors: FieldErrors) => {
      const firstField = Object.keys(nextErrors)[0];
      if (!firstField) return;
      const ids: Record<string, string> = {
        email: "checkout-email",
        phone: "checkout-phone",
        fullName: "delivery-name",
        address: "delivery-address",
        city: "delivery-city",
      };
      requestAnimationFrame(() => {
        document.getElementById(ids[firstField] ?? "")?.focus();
      });
    };
    if (step === 1) {
      const result = validateContact(contact);
      if ("error" in result) {
        const nextErrors: FieldErrors = {};
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
          nextErrors.email = "Enter a valid email address.";
        }
        if (!/^0?[789]\d{9}$|^\+234[789]\d{9}$/.test(
          contact.phone.replace(/[\s()-]/g, ""),
        )) {
          nextErrors.phone =
            "Enter a valid Nigerian phone number, for example 08012345678.";
        }
        setErrors(nextErrors);
        focusFirstError(nextErrors);
        return false;
      }
      setContact(result.contact);
      setErrors({});
      return true;
    }
    const result = validateDelivery(delivery);
    if ("error" in result) {
      const nextErrors: FieldErrors = {};
      if (delivery.fullName.trim().length < 2) {
        nextErrors.fullName = "Enter your full name.";
      }
      if (delivery.address.trim().length < 5) {
        nextErrors.address = "Enter a complete delivery address.";
      }
      if (delivery.city.trim().length < 2) {
        nextErrors.city = "Enter your city or town.";
      }
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return false;
    }
    setDelivery(result.delivery);
    setErrors({});
    return true;
  }

  async function beginPayment() {
    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    setNotice("");
    try {
      let activeSession = {
        ...session,
        contact,
        delivery,
        idempotencyKey:
          session.order?.status === "pending" && session.idempotencyKey
            ? session.idempotencyKey
            : createIdempotencyKey(),
        ...(session.order?.status === "pending"
          ? {}
          : { order: undefined, accessToken: undefined }),
      };
      saveSession(activeSession);
      setSession(activeSession);

      const createResponse = await fetch("/api/checkout/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(
            ({ productSlug, quantity, size, length, color, fit }) => ({
              productSlug,
              quantity,
              size,
              length,
              color,
              fit,
            }),
          ),
          contact,
          delivery,
          idempotencyKey: activeSession.idempotencyKey,
        }),
      });
      const created = (await createResponse.json()) as {
        error?: { code?: string; message?: string };
        order?: CreatedOrder;
        accessToken?: string;
        testMode?: boolean;
      };
      if (!createResponse.ok || !created.order || !created.accessToken) {
        if (created.error?.code === "ORDER_EXPIRED") {
          activeSession = {
            ...activeSession,
            idempotencyKey: createIdempotencyKey(),
            order: undefined,
            accessToken: undefined,
          };
          saveSession(activeSession);
          setSession(activeSession);
        }
        throw new Error(
          created.error?.message ??
            "Your order could not be prepared. Please try again.",
        );
      }
      activeSession = {
        ...activeSession,
        order: created.order,
        accessToken: created.accessToken,
      };
      setSession(activeSession);
      saveSession(activeSession);
      setTestMode(Boolean(created.testMode));
      if (created.order.status === "paid") {
        router.push(
          `/checkout/confirmation?order=${encodeURIComponent(created.order.orderNumber)}`,
        );
        return;
      }
      if (created.order.status !== "pending") {
        activeSession = {
          ...activeSession,
          idempotencyKey: createIdempotencyKey(),
          order: undefined,
          accessToken: undefined,
        };
        saveSession(activeSession);
        setSession(activeSession);
        setNotice(
          "A previous payment attempt is closed. Continue again to prepare a fresh checkout.",
        );
        return;
      }

      const paymentResponse = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: created.order.orderNumber,
          accessToken: created.accessToken,
        }),
      });
      const payment = (await paymentResponse.json()) as {
        mode?: string;
        authorizationUrl?: string;
        orderNumber?: string;
        error?: { code?: string; message?: string };
      };
      if (!paymentResponse.ok) {
        if (payment.error?.code === "ORDER_EXPIRED") {
          activeSession = {
            ...activeSession,
            idempotencyKey: createIdempotencyKey(),
            order: undefined,
            accessToken: undefined,
          };
          saveSession(activeSession);
          setSession(activeSession);
        }
        throw new Error(
          payment.error?.message ??
            "Secure payment could not be opened. Please try again.",
        );
      }
      if (payment.mode === "mock") {
        router.push(`/checkout/mock?order=${encodeURIComponent(created.order.orderNumber)}`);
      } else if (payment.authorizationUrl) {
        window.location.assign(payment.authorizationUrl);
      } else {
        throw new Error("Secure payment could not be opened. Please try again.");
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Secure payment is temporarily unavailable. Please try again.",
      );
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleNext() {
    if (!validateCurrentStep()) return;
    if (step < 3) {
      const nextStep = (step + 1) as CheckoutStep;
      setStep(nextStep);
      if (nextStep === 3 && session.order) setTestMode(true);
      return;
    }
    await beginPayment();
  }

  if (!hasHydrated || !hydratedSession || items.length === 0) {
    return (
      <section
        aria-label="Preparing checkout"
        className="min-h-[40vh] animate-pulse bg-pearl"
        role="status"
      >
        <span className="sr-only">Preparing checkout</span>
      </section>
    );
  }

  return (
    <section className="bg-pearl px-6 pb-24 md:px-10 md:pb-32">
      <div className="mx-auto max-w-[1200px]">
        <ol
          aria-label="Checkout progress"
          className="grid grid-cols-4 border-y border-noir/15"
        >
          {steps.map((label, index) => {
            const number = index + 1;
            const current = number === step;
            const complete = number < step;
            return (
              <li
                aria-current={current ? "step" : undefined}
                className={`border-b py-4 text-center text-[8px] uppercase tracking-[0.12em] sm:text-[10px] ${
                  current || complete
                    ? "border-old-gold text-noir"
                    : "border-transparent text-charcoal"
                }`}
                key={label}
              >
                <span className="mr-1 hidden sm:inline">{`0${number}`}</span>
                {label}
              </li>
            );
          })}
        </ol>
        {testMode ? (
          <p className="mt-5 border-l-2 border-old-gold px-3 py-2 text-xs text-charcoal">
            Test mode · no live payment will be taken.
          </p>
        ) : null}
        <div className="mt-9 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
              Step {step} of 3
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-[-0.04em] md:text-5xl">
              {steps[step - 1]}
            </h2>
            {notice ? (
              <div className="mt-6">
                <ErrorSummary message={notice} />
                {notice.toLowerCase().includes("no longer available") ? (
                  <Link
                    className="link-underline mt-4 inline-block text-[9px] uppercase tracking-[0.15em]"
                    href="/cart"
                  >
                    Return to your bag
                  </Link>
                ) : null}
              </div>
            ) : null}
            {step === 1 ? (
              <div className="mt-8 space-y-6">
                <Field error={errors.email} id="checkout-email" label="Email address">
                  <input
                    autoComplete="email"
                    className={fieldClass}
                    id="checkout-email"
                    onChange={(event) =>
                      setContact({ ...contact, email: event.target.value })
                    }
                    type="email"
                    value={contact.email}
                    aria-describedby={errors.email ? "checkout-email-error" : undefined}
                    aria-invalid={Boolean(errors.email)}
                    required
                  />
                </Field>
                <Field error={errors.phone} id="checkout-phone" label="Nigerian phone number">
                  <input
                    autoComplete="tel"
                    className={fieldClass}
                    id="checkout-phone"
                    onChange={(event) =>
                      setContact({ ...contact, phone: event.target.value })
                    }
                    placeholder="08012345678"
                    type="tel"
                    value={contact.phone}
                    aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                    aria-invalid={Boolean(errors.phone)}
                    required
                  />
                </Field>
                <p className="text-xs font-light text-charcoal">
                  Guest checkout is ready. An account is entirely optional.
                </p>
              </div>
            ) : null}
            {step === 2 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field error={errors.fullName} id="delivery-name" label="Full name">
                    <input
                      autoComplete="name"
                      className={fieldClass}
                      id="delivery-name"
                      onChange={(event) =>
                        setDelivery({ ...delivery, fullName: event.target.value })
                      }
                      value={delivery.fullName}
                      aria-describedby={errors.fullName ? "delivery-name-error" : undefined}
                      aria-invalid={Boolean(errors.fullName)}
                      required
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field error={errors.address} id="delivery-address" label="Address">
                    <textarea
                      autoComplete="street-address"
                      className={`${fieldClass} min-h-24 py-3`}
                      id="delivery-address"
                      onChange={(event) =>
                        setDelivery({ ...delivery, address: event.target.value })
                      }
                      value={delivery.address}
                      aria-describedby={errors.address ? "delivery-address-error" : undefined}
                      aria-invalid={Boolean(errors.address)}
                      required
                    />
                  </Field>
                </div>
                <Field error={errors.city} id="delivery-city" label="City">
                  <input
                    autoComplete="address-level2"
                    className={fieldClass}
                    id="delivery-city"
                    onChange={(event) =>
                      setDelivery({ ...delivery, city: event.target.value })
                    }
                    value={delivery.city}
                    aria-describedby={errors.city ? "delivery-city-error" : undefined}
                    aria-invalid={Boolean(errors.city)}
                    required
                  />
                </Field>
                <Field id="delivery-state" label="State / FCT">
                  <select
                    autoComplete="address-level1"
                    className={fieldClass}
                    id="delivery-state"
                    onChange={(event) =>
                      setDelivery({
                        ...delivery,
                        state: event.target.value as NigerianState,
                      })
                    }
                    value={delivery.state}
                  >
                    {nigerianStates.map((stateName) => (
                      <option key={stateName} value={stateName}>
                        {stateName}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field id="delivery-notes" label="Delivery notes · optional">
                    <textarea
                      className={`${fieldClass} min-h-20 py-3`}
                      id="delivery-notes"
                      maxLength={500}
                      onChange={(event) =>
                        setDelivery({ ...delivery, notes: event.target.value })
                      }
                      value={delivery.notes}
                    />
                  </Field>
                </div>
              </div>
            ) : null}
            {step === 3 ? (
              <div className="mt-8 border-y border-noir/15 py-6">
                <p className="font-display text-2xl">Review your order</p>
                <p className="mt-3 text-sm font-light leading-6 text-charcoal">
                  Your order is reserved for 30 minutes. Payment will be verified
                  securely before the order is confirmed.
                </p>
                <div className="mt-6 grid gap-5 border-t border-noir/15 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
                      Contact
                    </p>
                    <p className="mt-2 text-sm">{contact.email}</p>
                    <p className="mt-1 text-sm">{contact.phone}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.15em] text-charcoal">
                      Delivery
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      {delivery.fullName}
                      <br />
                      {delivery.address}
                      <br />
                      {delivery.city}, {delivery.state}
                    </p>
                  </div>
                </div>
                <p className="mt-6 text-xs font-light text-charcoal">
                  By continuing, you confirm that the delivery details and
                  selected pieces are correct.
                </p>
              </div>
            ) : null}
            <div className="mt-8 flex flex-wrap items-center gap-5">
              {step > 1 ? (
                <button
                  className="min-h-12 border border-noir/25 px-6 text-[9px] uppercase tracking-[0.15em]"
                  onClick={() => {
                    setNotice("");
                    setStep((step - 1) as CheckoutStep);
                  }}
                  type="button"
                >
                  Back
                </button>
              ) : null}
              <button
                className="min-h-12 bg-noir px-8 text-[9px] uppercase tracking-[0.15em] text-gold disabled:cursor-wait disabled:opacity-60"
                disabled={isSubmitting}
                onClick={handleNext}
                type="button"
              >
                {isSubmitting
                  ? "Preparing secure payment"
                  : step === 3
                    ? "Continue to payment"
                    : "Continue"}
              </button>
              <Link
                className="link-underline text-[9px] uppercase tracking-[0.15em]"
                href="/cart"
              >
                Return to bag
              </Link>
            </div>
          </div>
          <aside className="h-fit lg:sticky lg:top-8 lg:col-span-5">
            <details className="group border border-noir/15 lg:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 text-[9px] uppercase tracking-[0.15em]">
                <span>Order summary · {formatPrice(subtotal)}</span>
                <span aria-hidden="true" className="text-lg">+</span>
              </summary>
              <div className="border-t border-noir/15 p-4">
                <OrderSummary
                  deliveryState={delivery.state}
                  items={items}
                  subtotal={subtotal}
                />
              </div>
            </details>
            <div className="hidden border border-noir/15 p-6 lg:block">
              <h2 className="mb-6 font-display text-2xl">Order summary</h2>
              <OrderSummary
                deliveryState={delivery.state}
                items={items}
                subtotal={subtotal}
              />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
