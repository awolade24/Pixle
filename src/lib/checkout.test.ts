import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { getDeliveryFee } from "@/config/delivery";
import { pendingOrderLifetimeMs } from "@/config/checkout";
import { products } from "@/data/mock-products";
import { nairaToKobo } from "@/lib/currency";
import {
  calculateOrderTotals,
  CheckoutValidationError,
} from "@/lib/checkout-calculations";
import { LocalFileCheckoutRepository } from "@/server/order-repository";
import { processPaystackWebhook } from "@/server/paystack-webhook";
import { getPaymentMode, verifyPaystackSignature } from "@/server/paystack";
import { isHoneypotFilled } from "@/server/honeypot";
import { settlePaymentAndNotify } from "@/server/payment-settlement";
import { createRateLimiter } from "@/server/rate-limit";
import { getLocalJsonFallbackPath } from "@/server/local-json-storage";
import type { CheckoutLineInput } from "@/types/checkout";
import type { Product } from "@/types/catalog";

function requireProduct(slug: string): Product {
  const product = products.find((item) => item.slug === slug);
  if (!product) throw new Error(`Missing seed product: ${slug}`);
  return product;
}

const shirt = requireProduct("fine-poplin-shirt");

const selectedLine: CheckoutLineInput = {
  productSlug: shirt.slug,
  quantity: 1,
  size: "M",
  color: "Ivory",
  fit: "regular",
};
const secret = "sk_test_unit_test_secret";

async function createPaystackOrder(repository: LocalFileCheckoutRepository) {
  const totals = calculateOrderTotals([selectedLine], "Lagos", [shirt]);
  return repository.createOrder({
    accessToken: randomUUID().replaceAll("-", "").repeat(2),
    idempotencyKey: randomUUID(),
    contact: { email: "test@example.com", phone: "+2348012345678" },
    delivery: {
      fullName: "Test Client",
      address: "12 Atelier Road, Victoria Island",
      city: "Lagos",
      state: "Lagos",
      notes: "",
    },
    items: totals.items,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    paymentChannel: "paystack",
  });
}

test("recomputes subtotal and delivery from catalog prices, not client price fields", () => {
  const forgedLine = {
    ...selectedLine,
    price: 1,
    unitPrice: 1,
    total: 1,
  };
  const totals = calculateOrderTotals([forgedLine], "Lagos", [shirt]);
  assert.equal(totals.subtotal, 125_000);
  assert.equal(totals.deliveryFee, 3_500);
  assert.equal(totals.total, 128_500);
  assert.equal(totals.items[0].unitPrice, shirt.price);
});

test("rejects invalid variants and quantities beyond stock", () => {
  assert.throws(
    () =>
      calculateOrderTotals(
        [{ ...selectedLine, size: "XXXL" }],
        "Lagos",
        [shirt],
      ),
    (error: unknown) =>
      error instanceof CheckoutValidationError &&
      error.code === "INVALID_SELECTION",
  );
  assert.throws(
    () =>
      calculateOrderTotals(
        [{ ...selectedLine, quantity: shirt.stockQuantity + 1 }],
        "Lagos",
        [shirt],
      ),
    (error: unknown) =>
      error instanceof CheckoutValidationError &&
      error.code === "OUT_OF_STOCK",
  );
});

test("calculates delivery fees by zone and waives delivery at the threshold", () => {
  const zones = [
    { state: "Lagos" as const, fee: 3_500 },
    { state: "Oyo" as const, fee: 5_000 },
    { state: "Rivers" as const, fee: 8_000 },
  ];
  for (const zone of zones) {
    assert.equal(getDeliveryFee(zone.state, 149_999), zone.fee);
    assert.equal(getDeliveryFee(zone.state, 150_000), 0);
  }
});

test("calculates NGN to kobo exactly", () => {
  assert.equal(nairaToKobo(295_000), 29_500_000);
});

test("calculates catalog totals for multiple products and quantities", () => {
  const outerwear = products.find(
    (product) => product.slug === "evening-band-collar-shirt",
  );
  assert.ok(outerwear);
  const lines: CheckoutLineInput[] = [
    { ...selectedLine, quantity: 2 },
    {
      productSlug: outerwear.slug,
      quantity: 3,
      size: "L",
      color: "Noir",
      fit: "regular",
    },
  ];
  const totals = calculateOrderTotals(lines, "Lagos", [shirt, outerwear]);
  const expectedSubtotal = shirt.price * 2 + outerwear.price * 3;
  assert.equal(totals.subtotal, expectedSubtotal);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, expectedSubtotal);
});

test("validates HMAC SHA512 webhook signatures over the unchanged raw body", () => {
  const payload = '{"event":"charge.success","data":{"reference":"PC-2026-000001"}}';
  const signature = createHmac("sha512", secret).update(payload).digest("hex");
  assert.equal(verifyPaystackSignature(payload, signature, secret), true);
  assert.equal(
    verifyPaystackSignature(`${payload} `, signature, secret),
    false,
  );
  assert.equal(verifyPaystackSignature(payload, "not-a-signature", secret), false);
});

test("rejects a webhook event with an invalid signature", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-webhook-invalid-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const payload = JSON.stringify({ event: "charge.success", data: {} });
    const result = await processPaystackWebhook(
      payload,
      "invalid",
      secret,
      repository,
      async () => {
        throw new Error("Invalid signatures must not call Paystack verification.");
      },
      async () => undefined,
    );
    assert.equal(result.status, 401);
    assert.equal(result.body.error?.code, "INVALID_SIGNATURE");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("settles a duplicate charge.success once and sends one confirmation", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-webhook-duplicate-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    const payload = JSON.stringify({
      event: "charge.success",
      data: {
        reference: order.reference,
        status: "success",
        amount: nairaToKobo(order.total),
        currency: "NGN",
      },
    });
    const signature = createHmac("sha512", secret).update(payload).digest("hex");
    let confirmations = 0;
    const sendConfirmation = async () => {
      confirmations += 1;
    };

    const [first, duplicate] = await Promise.all([
      processPaystackWebhook(
        payload,
        signature,
        secret,
        repository,
        async (reference) => ({
          reference,
          status: "success",
          amount: nairaToKobo(order.total),
          currency: "NGN",
        }),
        sendConfirmation,
      ),
      processPaystackWebhook(
        payload,
        signature,
        secret,
        repository,
        async (reference) => ({
          reference,
          status: "success",
          amount: nairaToKobo(order.total),
          currency: "NGN",
        }),
        sendConfirmation,
      ),
    ]);
    const settledOrder = await repository.getOrder(order.orderNumber);

    assert.equal(first.status, 200);
    assert.equal(duplicate.status, 200);
    assert.match(order.orderNumber, /^PC-\d{4}-\d{6}$/);
    assert.equal(order.status, "pending");
    assert.equal(settledOrder?.status, "paid");
    assert.equal(confirmations, 1);
    assert.ok(settledOrder?.confirmationSentAt);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rechecks the order stock reservation when payment is verified", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-stock-recheck-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    const file = path.join(directory, "checkout.json");
    const saved = JSON.parse(await readFile(file, "utf8")) as {
      inventory: Record<string, number>;
    };
    saved.inventory[shirt.slug] = 0;
    await writeFile(file, JSON.stringify(saved), "utf8");

    const result = await repository.markPaid(
      order.reference,
      nairaToKobo(order.total),
    );
    const stored = await repository.getOrder(order.orderNumber);
    assert.equal(result.kind, "out-of-stock");
    assert.equal(stored?.status, "failed");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("moves a pending order to failed and releases its inventory reservation", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-order-failed-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    assert.equal(order.status, "pending");
    const failed = await repository.markPaymentFailed(order.orderNumber);
    assert.equal(failed?.status, "failed");
    assert.equal(failed?.inventoryReserved, false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("payment initialization is claimed once and reuses its saved transaction URL", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-init-claim-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    const claims = await Promise.all([
      repository.claimPaymentInitialization(order.orderNumber),
      repository.claimPaymentInitialization(order.orderNumber),
    ]);
    assert.equal(claims.filter((claim) => claim.kind === "claimed").length, 1);
    assert.equal(
      claims.filter((claim) => claim.kind === "in-progress").length,
      1,
    );
    await repository.setAuthorizationUrl(
      order.orderNumber,
      "https://checkout.paystack.com/test-authorization",
    );
    assert.deepEqual(
      await repository.claimPaymentInitialization(order.orderNumber),
      {
        kind: "already-initialized",
        authorizationUrl: "https://checkout.paystack.com/test-authorization",
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("pending orders expire after the configured lifetime and release stock", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-order-expiry-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    const expiryMs = Date.parse(order.expiresAt);
    assert.equal(expiryMs - Date.parse(order.createdAt), pendingOrderLifetimeMs);

    const expiredCount = await repository.expirePendingOrders(
      new Date(expiryMs + 1),
    );
    const stored = await repository.getOrder(order.orderNumber);
    const state = JSON.parse(
      await readFile(path.join(directory, "checkout.json"), "utf8"),
    ) as { inventory: Record<string, number> };

    assert.equal(expiredCount, 1);
    assert.equal(stored?.status, "expired");
    assert.equal(stored?.inventoryReserved, false);
    assert.equal(state.inventory[shirt.slug], shirt.stockQuantity);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("late successful payment after expiry rechecks stock and fulfils when available", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-late-paid-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    await repository.expirePendingOrders(new Date(Date.parse(order.expiresAt) + 1));

    const result = await repository.markPaid(
      order.reference,
      nairaToKobo(order.total),
    );

    assert.equal(result.kind, "paid");
    if (result.kind === "paid") {
      assert.equal(result.order.status, "paid");
      assert.ok(result.order.latePaymentAt);
    }
    const state = JSON.parse(
      await readFile(path.join(directory, "checkout.json"), "utf8"),
    ) as { inventory: Record<string, number> };
    assert.equal(state.inventory[shirt.slug], shirt.stockQuantity - 1);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("late successful payment with unavailable stock is flagged and logged for manual refund", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-late-refund-"));
  const previousError = console.error;
  const logged: unknown[][] = [];
  console.error = (...args: unknown[]) => logged.push(args);
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const expiredOrder = await createPaystackOrder(repository);
    await repository.expirePendingOrders(
      new Date(Date.parse(expiredOrder.expiresAt) + 1),
    );

    for (let index = 0; index < shirt.stockQuantity; index += 1) {
      await createPaystackOrder(repository);
    }

    const result = await settlePaymentAndNotify(
      expiredOrder.reference,
      nairaToKobo(expiredOrder.total),
      repository,
      async () => undefined,
    );
    const stored = await repository.getOrder(expiredOrder.orderNumber);

    assert.equal(result.kind, "manual-refund-required");
    assert.equal(stored?.status, "expired");
    assert.equal(stored?.manualRefundRequired, true);
    assert.ok(stored?.latePaymentAt);
    assert.equal(logged.length, 1);
    assert.match(String(logged[0]?.[0]), /manual refund required/i);
  } finally {
    console.error = previousError;
    await rm(directory, { recursive: true, force: true });
  }
});

test("expiry cleanup never changes paid orders", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-paid-expiry-"));
  try {
    const repository = new LocalFileCheckoutRepository(directory);
    const order = await createPaystackOrder(repository);
    const paid = await repository.markPaid(
      order.reference,
      nairaToKobo(order.total),
    );
    assert.equal(paid.kind, "paid");

    const expiredCount = await repository.expirePendingOrders(
      new Date(Date.now() + pendingOrderLifetimeMs * 3),
    );

    assert.equal(expiredCount, 0);
    assert.equal(
      (await repository.getOrder(order.orderNumber))?.status,
      "paid",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("checkout rate limiter allows the configured count and rejects excess requests", () => {
  const limiter = createRateLimiter();
  assert.deepEqual(limiter.consume("orders:client-a", 2, 60_000, 10_000), {
    allowed: true,
    retryAfterSeconds: 0,
  });
  assert.equal(limiter.consume("orders:client-a", 2, 60_000, 10_001).allowed, true);
  const blocked = limiter.consume("orders:client-a", 2, 60_000, 10_002);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds, 60);
  assert.equal(limiter.consume("orders:client-b", 2, 60_000, 10_002).allowed, true);
  assert.equal(limiter.consume("orders:client-a", 2, 60_000, 70_000).allowed, true);
});

test("local JSON storage falls back when the project directory is not writable", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "pixzle-storage-fallback-"));
  const blockedDirectory = path.join(directory, "not-a-directory");
  const previousWarning = console.warn;
  console.warn = () => undefined;
  await writeFile(blockedDirectory, "occupied");
  try {
    const repository = new LocalFileCheckoutRepository(blockedDirectory);
    const order = await createPaystackOrder(repository);
    assert.equal((await repository.getOrder(order.orderNumber))?.status, "pending");
  } finally {
    const fallbackFile = getLocalJsonFallbackPath(
      path.join(blockedDirectory, "checkout.json"),
    );
    if (fallbackFile) {
      await rm(path.dirname(fallbackFile), { recursive: true, force: true });
    }
    console.warn = previousWarning;
    await rm(directory, { recursive: true, force: true });
  }
});

test("demo mode always selects mock payments when Paystack keys are configured", () => {
  const previousDemoMode = process.env.DEMO_MODE;
  const previousSecret = process.env.PAYSTACK_SECRET_KEY;
  process.env.DEMO_MODE = "true";
  process.env.PAYSTACK_SECRET_KEY = "sk_test_demo_override";
  try {
    assert.equal(getPaymentMode(), "mock");
  } finally {
    if (previousDemoMode === undefined) delete process.env.DEMO_MODE;
    else process.env.DEMO_MODE = previousDemoMode;
    if (previousSecret === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = previousSecret;
  }
});

test("enquiry honeypot detects filled values and accepts an empty field", () => {
  assert.equal(isHoneypotFilled("automated submission"), true);
  assert.equal(isHoneypotFilled("  "), false);
  assert.equal(isHoneypotFilled(undefined), false);
});
