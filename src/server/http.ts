import { NextResponse } from "next/server";
import type { OrderRecord } from "@/types/checkout";

export function jsonError(
  message: string,
  status: number,
  code: string,
  headers?: Record<string, string>,
) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function parseJson<T>(value: unknown): T | null {
  return value && typeof value === "object" ? (value as T) : null;
}

export function toPublicOrder(order: OrderRecord) {
  const privateFields = new Set([
    "accessToken",
    "idempotencyKey",
    "inventoryReserved",
    "confirmationClaimedAt",
    "paymentInitializationStartedAt",
  ]);
  return Object.fromEntries(
    Object.entries(order).filter(([key]) => !privateFields.has(key)),
  );
}
