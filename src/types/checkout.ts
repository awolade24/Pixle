import type { NigerianState } from "@/config/delivery";

export type ContactDetails = {
  email: string;
  phone: string;
};

export type DeliveryDetails = {
  fullName: string;
  address: string;
  city: string;
  state: NigerianState;
  notes: string;
};

export type CheckoutLineInput = {
  productSlug: string;
  quantity: number;
  size: string;
  length?: string;
  color: string;
  fit: string;
};

export type OrderLine = CheckoutLineInput & {
  name: string;
  unitPrice: number;
};

export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

export type OrderRecord = {
  id: string;
  accessToken: string;
  idempotencyKey: string;
  orderNumber: string;
  reference: string;
  status: OrderStatus;
  inventoryReserved?: boolean;
  contact: ContactDetails;
  delivery: DeliveryDetails;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
  confirmationSentAt?: string;
  confirmationClaimedAt?: string;
  authorizationUrl?: string;
  paymentInitializationStartedAt?: string;
  latePaymentAt?: string;
  manualRefundRequired?: boolean;
  paymentChannel: "mock" | "paystack";
};

export type OrderTotals = {
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};
