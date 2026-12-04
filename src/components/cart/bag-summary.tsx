import Link from "next/link";
import { complimentaryDeliveryThreshold } from "@/config/delivery";
import { formatPrice } from "@/lib/currency";

export function BagSummary({
  subtotal,
  checkoutHref = "/checkout",
  onCheckout,
}: {
  subtotal: number;
  checkoutHref?: string;
  onCheckout?: () => void;
}) {
  const remaining = Math.max(complimentaryDeliveryThreshold - subtotal, 0);
  const progress = Math.min(
    (subtotal / complimentaryDeliveryThreshold) * 100,
    100,
  );

  return (
    <div className="border-t border-noir/20 pt-5">
      {remaining > 0 ? (
        <p className="text-sm font-light text-charcoal">
          Complimentary delivery on orders over{" "}
          <span className="font-medium text-noir">
            {formatPrice(complimentaryDeliveryThreshold)}
          </span>
          . Add {formatPrice(remaining)} more.
        </p>
      ) : (
        <p className="text-sm font-light text-charcoal">
          Your order qualifies for complimentary delivery.
        </p>
      )}
      <div
        aria-label={`Complimentary delivery progress: ${Math.round(progress)}%`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(progress)}
        className="mt-3 h-px bg-noir/15"
        role="progressbar"
      >
        <div
          className="h-px bg-old-gold transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-5 flex items-center justify-between">
        <p className="text-[10px] uppercase tracking-[0.15em]">Subtotal</p>
        <p className="font-display text-xl">{formatPrice(subtotal)}</p>
      </div>
      <p className="mt-2 text-xs font-light text-charcoal">
        Delivery and applicable taxes are calculated at checkout.
      </p>
      <Link
        className="mt-6 flex min-h-12 items-center justify-center bg-noir px-5 text-[10px] uppercase tracking-[0.15em] text-gold"
        href={checkoutHref}
        onClick={onCheckout}
      >
        Continue to checkout
      </Link>
    </div>
  );
}
