const ngnFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "symbol",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number) {
  return ngnFormatter.format(amount).replace(/\u00a0/g, " ");
}

export function nairaToKobo(amount: number) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("NGN amount must be a non-negative safe integer.");
  }
  const amountKobo = amount * 100;
  if (!Number.isSafeInteger(amountKobo)) {
    throw new RangeError("NGN amount is too large to convert to kobo.");
  }
  return amountKobo;
}
