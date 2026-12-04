import { nigerianStates } from "@/config/delivery";
import type {
  ContactDetails,
  DeliveryDetails,
} from "@/types/checkout";

export function isValidNigerianPhone(phone: string) {
  const normalized = phone.replace(/[\s()-]/g, "");
  return /^(?:\+234|0)[789]\d{9}$/.test(normalized);
}

export function normalizePhone(phone: string) {
  const normalized = phone.replace(/[\s()-]/g, "");
  return normalized.startsWith("0")
    ? `+234${normalized.slice(1)}`
    : normalized;
}

export function validateContact(
  value: unknown,
): { contact: ContactDetails } | { error: string } {
  if (!value || typeof value !== "object") {
    return { error: "Enter your contact details to continue." };
  }

  const contact = value as Partial<ContactDetails>;
  const email = contact.email?.trim().toLowerCase() ?? "";
  const phone = contact.phone?.trim() ?? "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: "Enter a valid email address." };
  }
  if (!isValidNigerianPhone(phone)) {
    return { error: "Enter a valid Nigerian phone number, for example 08012345678." };
  }

  return { contact: { email, phone: normalizePhone(phone) } };
}

export function validateDelivery(
  value: unknown,
): { delivery: DeliveryDetails } | { error: string } {
  if (!value || typeof value !== "object") {
    return { error: "Enter your delivery details to continue." };
  }

  const delivery = value as Partial<DeliveryDetails>;
  const fullName = delivery.fullName?.trim() ?? "";
  const address = delivery.address?.trim() ?? "";
  const city = delivery.city?.trim() ?? "";
  const state = delivery.state;
  const notes = delivery.notes?.trim() ?? "";

  if (fullName.length < 2 || fullName.length > 100) {
    return { error: "Enter your full name." };
  }
  if (address.length < 5 || address.length > 250) {
    return { error: "Enter a complete delivery address." };
  }
  if (city.length < 2 || city.length > 80) {
    return { error: "Enter your city or town." };
  }
  if (!state || !nigerianStates.includes(state)) {
    return { error: "Choose a Nigerian state or the FCT." };
  }
  if (notes.length > 500) {
    return { error: "Delivery notes must be 500 characters or fewer." };
  }

  return {
    delivery: {
      fullName,
      address,
      city,
      state,
      notes,
    },
  };
}
