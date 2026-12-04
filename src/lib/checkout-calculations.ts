import { getDeliveryFee } from "@/config/delivery";
import { getProductBySlug } from "@/data/catalog";
import type { CheckoutLineInput, OrderTotals } from "@/types/checkout";
import type { Product } from "@/types/catalog";

export class CheckoutValidationError extends Error {
  constructor(
    message: string,
    readonly code:
      | "INVALID_CART"
      | "INVALID_SELECTION"
      | "OUT_OF_STOCK"
      | "INVALID_DELIVERY",
  ) {
    super(message);
    this.name = "CheckoutValidationError";
  }
}

export function calculateOrderTotals(
  inputItems: CheckoutLineInput[],
  state: Parameters<typeof getDeliveryFee>[0],
  products: Product[],
): OrderTotals {
  if (!Array.isArray(inputItems) || inputItems.length === 0) {
    throw new CheckoutValidationError(
      "Your bag is empty. Return to your bag to choose a piece.",
      "INVALID_CART",
    );
  }

  const productBySlug = new Map(products.map((product) => [product.slug, product]));
  const items = inputItems.map((item) => {
    const product = productBySlug.get(item.productSlug);
    if (
      !product ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 20
    ) {
      throw new CheckoutValidationError(
        "A piece or quantity in your bag could not be confirmed.",
        "INVALID_CART",
      );
    }

    if (
      !product.available ||
      product.stockQuantity < item.quantity
    ) {
      throw new CheckoutValidationError(
        `${product.name} is no longer available in the requested quantity.`,
        "OUT_OF_STOCK",
      );
    }

    const validSelection =
      product.sizes.includes(item.size) &&
      product.colors.some((color) => color.name === item.color) &&
      product.fits.includes(item.fit as (typeof product.fits)[number]) &&
      (!product.lengths ||
        (Boolean(item.length) && product.lengths.includes(item.length ?? ""))) &&
      (!item.length || product.lengths?.includes(item.length) === true);

    if (!validSelection) {
      throw new CheckoutValidationError(
        `Please check the size, colour and fit selected for ${product.name}.`,
        "INVALID_SELECTION",
      );
    }

    return {
      productSlug: product.slug,
      name: product.name,
      quantity: item.quantity,
      size: item.size,
      length: item.length,
      color: item.color,
      fit: item.fit,
      unitPrice: product.price,
    };
  });

  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const deliveryFee = getDeliveryFee(state, subtotal);

  return {
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };
}

export function calculateCatalogOrderTotals(
  inputItems: CheckoutLineInput[],
  state: Parameters<typeof getDeliveryFee>[0],
) {
  return calculateOrderTotals(
    inputItems,
    state,
    inputItems.map((item) => getProductBySlug(item.productSlug)).filter(
      (product): product is Product => product !== undefined,
    ),
  );
}
