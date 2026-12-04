export const complimentaryDeliveryThreshold = 150_000;

export const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

export type NigerianState = (typeof nigerianStates)[number];
export type DeliveryZone = "lagos" | "south-west" | "rest-of-nigeria";

export const deliveryFees: Record<DeliveryZone, number> = {
  lagos: 3_500,
  "south-west": 5_000,
  "rest-of-nigeria": 8_000,
};

const southWestStates = new Set<NigerianState>([
  "Ekiti",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
]);

export function getDeliveryZone(state: NigerianState): DeliveryZone {
  if (state === "Lagos") return "lagos";
  if (southWestStates.has(state)) return "south-west";
  return "rest-of-nigeria";
}

export function getDeliveryFee(state: NigerianState, subtotal: number) {
  if (subtotal >= complimentaryDeliveryThreshold) return 0;
  return deliveryFees[getDeliveryZone(state)];
}
