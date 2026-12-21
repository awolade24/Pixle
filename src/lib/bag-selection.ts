export type BagItem = {
  key: string;
  productSlug: string;
  quantity: number;
  size: string;
  length?: string;
  color: string;
  fit: string;
};

export const MAX_BAG_QUANTITY = 20;

export function makeBagItemKey(item: Omit<BagItem, "key" | "quantity">) {
  return [item.productSlug, item.size, item.length ?? "", item.color, item.fit].join("::");
}

export function normalizeBagItems(items: BagItem[]): BagItem[] {
  const merged = new Map<string, BagItem>();
  for (const item of items) {
    if (!item?.productSlug || !item.size || !item.color || !item.fit) continue;
    const normalized: Omit<BagItem, "key" | "quantity"> = {
      productSlug: item.productSlug.trim(),
      size: item.size.trim(),
      length: item.length?.trim() || undefined,
      color: item.color.trim(),
      fit: item.fit.trim(),
    };
    if (!normalized.productSlug || !normalized.size || !normalized.color || !normalized.fit) continue;
    const key = makeBagItemKey(normalized);
    const quantity = Number.isFinite(item.quantity)
      ? Math.min(MAX_BAG_QUANTITY, Math.max(1, Math.floor(item.quantity)))
      : 1;
    const existing = merged.get(key);
    merged.set(key, {
      ...normalized,
      key,
      quantity: existing ? Math.min(MAX_BAG_QUANTITY, existing.quantity + quantity) : quantity,
    });
  }
  return [...merged.values()];
}

export function mergeBagSelections(localItems: BagItem[], remoteItems: BagItem[]): BagItem[] {
  return normalizeBagItems([...remoteItems, ...localItems]);
}
