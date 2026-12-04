import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { pendingOrderLifetimeMs } from "@/config/checkout";
import { products } from "@/data/mock-products";
import { nairaToKobo } from "@/lib/currency";
import type { OrderRecord } from "@/types/checkout";

type CheckoutState = {
  sequence: number;
  inventory: Record<string, number>;
  orders: OrderRecord[];
};

export type CreateOrderInput = Omit<
  OrderRecord,
  | "id"
  | "orderNumber"
  | "reference"
  | "status"
  | "inventoryReserved"
  | "createdAt"
  | "expiresAt"
  | "paidAt"
  | "confirmationSentAt"
  | "confirmationClaimedAt"
  | "authorizationUrl"
  | "paymentInitializationStartedAt"
>;

export class OutOfStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OutOfStockError";
  }
}

export type PaymentResult =
  | { kind: "paid"; order: OrderRecord; alreadyPaid: boolean }
  | { kind: "out-of-stock"; order: OrderRecord }
  | { kind: "not-found" }
  | { kind: "not-pending"; order: OrderRecord }
  | { kind: "expired"; order: OrderRecord }
  | { kind: "manual-refund-required"; order: OrderRecord }
  | { kind: "amount-mismatch"; order: OrderRecord };

export type PaymentInitializationClaim =
  | { kind: "claimed" }
  | { kind: "already-initialized"; authorizationUrl: string }
  | { kind: "in-progress" }
  | { kind: "not-pending" };

export interface CheckoutRepository {
  createOrder(input: CreateOrderInput): Promise<OrderRecord>;
  getOrder(orderNumber: string): Promise<OrderRecord | undefined>;
  getOrderByReference(reference: string): Promise<OrderRecord | undefined>;
  setAuthorizationUrl(
    orderNumber: string,
    authorizationUrl: string,
  ): Promise<OrderRecord | undefined>;
  claimPaymentInitialization(
    orderNumber: string,
  ): Promise<PaymentInitializationClaim>;
  releasePaymentInitialization(orderNumber: string): Promise<void>;
  expirePendingOrders(now?: Date): Promise<number>;
  markPaymentFailed(
    orderNumber: string,
    status?: "failed" | "cancelled",
  ): Promise<OrderRecord | undefined>;
  markPaid(
    reference: string,
    amountKobo: number,
  ): Promise<PaymentResult>;
  markConfirmationSent(orderNumber: string): Promise<void>;
  claimConfirmation(orderNumber: string): Promise<OrderRecord | undefined>;
  releaseConfirmationClaim(orderNumber: string): Promise<void>;
}

function initialState(): CheckoutState {
  return {
    sequence: 0,
    inventory: Object.fromEntries(
      products.map((product) => [product.slug, product.stockQuantity]),
    ),
    orders: [],
  };
}

export class LocalFileCheckoutRepository implements CheckoutRepository {
  private readonly dataFile: string;
  private queue: Promise<void> = Promise.resolve();

  constructor(dataDirectory = path.join(process.cwd(), ".data")) {
    this.dataFile = path.join(dataDirectory, "checkout.json");
  }

  private async exclusive<T>(operation: () => Promise<T>): Promise<T> {
    const previous = this.queue;
    let release!: () => void;
    this.queue = new Promise<void>((resolve) => {
      release = resolve;
    });
    await previous;
    try {
      return await operation();
    } finally {
      release();
    }
  }

  private async readState(): Promise<CheckoutState> {
    try {
      const content = await readFile(this.dataFile, "utf8");
      const state = JSON.parse(content) as CheckoutState;
      const seed = initialState();
      return {
        sequence: state.sequence,
        inventory: { ...seed.inventory, ...state.inventory },
        orders: state.orders,
      };
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        return initialState();
      }
      throw error;
    }
  }

  private async writeState(state: CheckoutState) {
    await mkdir(path.dirname(this.dataFile), { recursive: true });
    const temporaryFile = `${this.dataFile}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(temporaryFile, JSON.stringify(state, null, 2), "utf8");
    await rename(temporaryFile, this.dataFile);
  }

  async createOrder(input: CreateOrderInput) {
    return this.exclusive(async () => {
      const state = await this.readState();
      const expired = this.expireOrders(state, Date.now());
      if (expired > 0) await this.writeState(state);
      const duplicate = state.orders.find(
        (order) => order.idempotencyKey === input.idempotencyKey,
      );
      if (duplicate) {
        await this.writeState(state);
        return duplicate;
      }

      for (const item of input.items) {
        if ((state.inventory[item.productSlug] ?? 0) < item.quantity) {
          throw new OutOfStockError(
            `${item.name} is no longer available in the requested quantity.`,
          );
        }
      }

      for (const item of input.items) {
        state.inventory[item.productSlug] -= item.quantity;
      }
      state.sequence += 1;
      const year = new Date().getFullYear();
      const orderNumber = `PC-${year}-${String(state.sequence).padStart(6, "0")}`;
      const createdAt = new Date().toISOString();
      const order: OrderRecord = {
        ...input,
        id: randomUUID(),
        orderNumber,
        reference: orderNumber,
        status: "pending",
        inventoryReserved: true,
        createdAt,
        expiresAt: new Date(Date.now() + pendingOrderLifetimeMs).toISOString(),
      };
      state.orders.push(order);
      await this.writeState(state);
      return order;
    });
  }

  async getOrder(orderNumber: string) {
    const state = await this.readState();
    return state.orders.find((order) => order.orderNumber === orderNumber);
  }

  async getOrderByReference(reference: string) {
    const state = await this.readState();
    return state.orders.find((order) => order.reference === reference);
  }

  async setAuthorizationUrl(orderNumber: string, authorizationUrl: string) {
    return this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order) return undefined;
      if (order.status !== "pending") return order;
      order.authorizationUrl = authorizationUrl;
      order.paymentInitializationStartedAt = undefined;
      await this.writeState(state);
      return order;
    });
  }

  async claimPaymentInitialization(orderNumber: string) {
    return this.exclusive(async (): Promise<PaymentInitializationClaim> => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "pending") return { kind: "not-pending" };
      if (order.authorizationUrl) {
        return {
          kind: "already-initialized",
          authorizationUrl: order.authorizationUrl,
        };
      }
      const claimedAt = Date.parse(order.paymentInitializationStartedAt ?? "");
      if (Number.isFinite(claimedAt) && Date.now() - claimedAt < 30_000) {
        return { kind: "in-progress" };
      }
      order.paymentInitializationStartedAt = new Date().toISOString();
      await this.writeState(state);
      return { kind: "claimed" };
    });
  }

  async releasePaymentInitialization(orderNumber: string) {
    await this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "pending" || order.authorizationUrl) return;
      order.paymentInitializationStartedAt = undefined;
      await this.writeState(state);
    });
  }

  async markPaymentFailed(
    orderNumber: string,
    status: "failed" | "cancelled" = "failed",
  ) {
    return this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "pending") return order;
      order.status =
        Date.parse(order.expiresAt) <= Date.now() ? "expired" : status;
      this.releaseReservation(state, order);
      await this.writeState(state);
      return order;
    });
  }

  async markPaid(reference: string, amountKobo: number): Promise<PaymentResult> {
    return this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.reference === reference);
      if (!order) return { kind: "not-found" };
      if (order.status === "paid") {
        return { kind: "paid", order, alreadyPaid: true };
      }
      if (order.status !== "pending" && order.status !== "expired") {
        return { kind: "not-pending", order };
      }
      if (amountKobo !== nairaToKobo(order.total)) {
        order.status = "failed";
        this.releaseReservation(state, order);
        await this.writeState(state);
        return { kind: "amount-mismatch", order };
      }

      const latePayment = order.status === "expired" ||
        Date.parse(order.expiresAt) <= Date.now();
      if (latePayment) {
        order.status = "expired";
        this.releaseReservation(state, order);
      }

      if (order.inventoryReserved && !this.hasValidReservation(state, order)) {
        order.status = "failed";
        this.releaseReservation(state, order);
        await this.writeState(state);
        return { kind: "out-of-stock", order };
      }

      if (!order.inventoryReserved) {
        const outOfStock = order.items.find(
          (item) => (state.inventory[item.productSlug] ?? 0) < item.quantity,
        );
        if (outOfStock) {
          if (latePayment) {
            order.manualRefundRequired = true;
            order.latePaymentAt = new Date().toISOString();
            await this.writeState(state);
            return { kind: "manual-refund-required", order };
          }
          order.status = "failed";
          await this.writeState(state);
          return { kind: "out-of-stock", order };
        }
        for (const item of order.items) {
          state.inventory[item.productSlug] -= item.quantity;
        }
      }

      order.status = "paid";
      order.inventoryReserved = false;
      order.paidAt = new Date().toISOString();
      if (latePayment) order.latePaymentAt = order.paidAt;
      await this.writeState(state);
      return { kind: "paid", order, alreadyPaid: false };
    });
  }

  private releaseReservation(state: CheckoutState, order: OrderRecord) {
    if (!order.inventoryReserved) return;
    for (const item of order.items) {
      const stock = products.find((product) => product.slug === item.productSlug)
        ?.stockQuantity;
      state.inventory[item.productSlug] =
        Math.min(
          stock ?? Number.MAX_SAFE_INTEGER,
          (state.inventory[item.productSlug] ?? 0) + item.quantity,
        );
    }
    order.inventoryReserved = false;
  }

  private hasValidReservation(state: CheckoutState, order: OrderRecord) {
    const stockBySlug = new Map(
      products.map((product) => [product.slug, product.stockQuantity]),
    );
    const paidBySlug = new Map<string, number>();
    const reservedBySlug = new Map<string, number>();
    for (const reservedOrder of state.orders) {
      for (const item of reservedOrder.items) {
        if (reservedOrder.status === "paid") {
          paidBySlug.set(
            item.productSlug,
            (paidBySlug.get(item.productSlug) ?? 0) + item.quantity,
          );
        } else if (
          reservedOrder.status === "pending" &&
          reservedOrder.inventoryReserved
        ) {
          reservedBySlug.set(
            item.productSlug,
            (reservedBySlug.get(item.productSlug) ?? 0) + item.quantity,
          );
        }
      }
    }
    return order.items.every((item) => {
      const stock = stockBySlug.get(item.productSlug) ?? 0;
      const available = state.inventory[item.productSlug] ?? 0;
      const committed =
        (paidBySlug.get(item.productSlug) ?? 0) +
        (reservedBySlug.get(item.productSlug) ?? 0);
      return (
        available >= 0 &&
        available <= stock &&
        committed === stock - available &&
        (reservedBySlug.get(item.productSlug) ?? 0) <= stock &&
        (reservedBySlug.get(item.productSlug) ?? 0) >= item.quantity
      );
    });
  }

  private expireOrders(state: CheckoutState, now: number) {
    let expired = 0;
    for (const order of state.orders) {
      if (order.status === "pending" && Date.parse(order.expiresAt) <= now) {
        order.status = "expired";
        this.releaseReservation(state, order);
        expired += 1;
      }
    }
    return expired;
  }

  async expirePendingOrders(now = new Date()) {
    return this.exclusive(async () => {
      const state = await this.readState();
      const expired = this.expireOrders(state, now.getTime());
      if (expired > 0) await this.writeState(state);
      return expired;
    });
  }

  async markConfirmationSent(orderNumber: string) {
    await this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "paid" || order.confirmationSentAt) return;
      order.confirmationSentAt = new Date().toISOString();
      order.confirmationClaimedAt = undefined;
      await this.writeState(state);
    });
  }

  async claimConfirmation(orderNumber: string) {
    return this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "paid" || order.confirmationSentAt) {
        return undefined;
      }
      const claimedAt = Date.parse(order.confirmationClaimedAt ?? "");
      if (Number.isFinite(claimedAt) && Date.now() - claimedAt < 5 * 60_000) {
        return undefined;
      }
      order.confirmationClaimedAt = new Date().toISOString();
      await this.writeState(state);
      return order;
    });
  }

  async releaseConfirmationClaim(orderNumber: string) {
    await this.exclusive(async () => {
      const state = await this.readState();
      const order = state.orders.find((item) => item.orderNumber === orderNumber);
      if (!order || order.status !== "paid" || order.confirmationSentAt) return;
      order.confirmationClaimedAt = undefined;
      await this.writeState(state);
    });
  }
}

export const checkoutRepository: CheckoutRepository =
  new LocalFileCheckoutRepository();
