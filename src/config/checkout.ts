export const pendingOrderLifetimeMs = 30 * 60 * 1000;

export const checkoutRateLimits = {
  orderCreation: { requests: 8, windowMs: 60_000 },
  paymentInitialization: { requests: 6, windowMs: 60_000 },
  enquiry: { requests: 4, windowMs: 60_000 },
  newsletter: { requests: 3, windowMs: 60_000 },
} as const;
