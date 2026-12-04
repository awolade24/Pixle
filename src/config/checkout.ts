export const pendingOrderLifetimeMs = 30 * 60 * 1000;

export const checkoutRateLimits = {
  orderCreation: { requests: 8, windowMs: 60_000 },
  paymentInitialization: { requests: 6, windowMs: 60_000 },
} as const;
