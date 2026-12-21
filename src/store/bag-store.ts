"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  MAX_BAG_QUANTITY,
  makeBagItemKey,
  mergeBagSelections,
  normalizeBagItems,
  type BagItem,
} from "@/lib/bag-selection";

export { MAX_BAG_QUANTITY, makeBagItemKey, mergeBagSelections, normalizeBagItems };
export type { BagItem };

type BagStore = {
  items: BagItem[];
  wishlistSlugs: string[];
  isCartOpen: boolean;
  hasHydrated: boolean;
  addItem: (item: Omit<BagItem, "key" | "quantity">) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clearBag: () => void;
  toggleWishlist: (slug: string) => void;
  addToWishlist: (slug: string) => void;
  removeFromWishlist: (slug: string) => void;
  mergeSelections: (items: BagItem[], wishlistSlugs: string[]) => void;
  openCart: () => void;
  closeCart: () => void;
  setHasHydrated: (value: boolean) => void;
};

export const useBagStore = create<BagStore>()(
  persist(
    (set) => ({
      items: [],
      wishlistSlugs: [],
      isCartOpen: false,
      hasHydrated: false,
      addItem: (item) =>
        set((state) => {
          if (!item.productSlug || !item.size || !item.color || !item.fit) return state;
          const normalized = {
            productSlug: item.productSlug.trim(),
            size: item.size.trim(),
            length: item.length?.trim() || undefined,
            color: item.color.trim(),
            fit: item.fit.trim(),
          };
          const key = makeBagItemKey(normalized);
          const existingItem = state.items.find((lineItem) => lineItem.key === key);
          const items = existingItem
            ? state.items.map((lineItem) =>
                lineItem.key === key
                  ? { ...lineItem, quantity: Math.min(MAX_BAG_QUANTITY, lineItem.quantity + 1) }
                  : lineItem,
              )
            : [...state.items, { ...normalized, key, quantity: 1 }];
          return { items, isCartOpen: true };
        }),
      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((item) => item.key !== key) })),
      setQuantity: (key, quantity) =>
        set((state) => {
          if (!Number.isFinite(quantity)) return state;
          const normalizedQuantity = Math.floor(quantity);
          return {
            items:
              normalizedQuantity <= 0
                ? state.items.filter((item) => item.key !== key)
                : state.items.map((item) =>
                    item.key === key
                      ? { ...item, quantity: Math.min(MAX_BAG_QUANTITY, normalizedQuantity) }
                      : item,
                  ),
          };
        }),
      clearBag: () => set({ items: [] }),
      toggleWishlist: (slug) =>
        set((state) => {
          const normalizedSlug = slug.trim();
          if (!normalizedSlug) return state;
          return {
            wishlistSlugs: state.wishlistSlugs.includes(normalizedSlug)
              ? state.wishlistSlugs.filter((item) => item !== normalizedSlug)
              : [...new Set([...state.wishlistSlugs, normalizedSlug])],
          };
        }),
      addToWishlist: (slug) =>
        set((state) => {
          const normalizedSlug = slug.trim();
          return normalizedSlug
            ? { wishlistSlugs: [...new Set([...state.wishlistSlugs, normalizedSlug])] }
            : state;
        }),
      removeFromWishlist: (slug) =>
        set((state) => ({
          wishlistSlugs: state.wishlistSlugs.filter((item) => item !== slug),
        })),
      mergeSelections: (items, wishlistSlugs) =>
        set((state) => ({
          items: mergeBagSelections(state.items, items),
          wishlistSlugs: [...new Set([...state.wishlistSlugs, ...wishlistSlugs])],
        })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "pixzle-couture-bag",
      storage: createJSONStorage(() => window.localStorage),
      skipHydration: true,
      partialize: (state) => ({ items: state.items, wishlistSlugs: state.wishlistSlugs }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<BagStore>;
        return {
          ...currentState,
          items: normalizeBagItems(Array.isArray(persisted.items) ? persisted.items : []),
          wishlistSlugs: Array.isArray(persisted.wishlistSlugs)
            ? [...new Set(persisted.wishlistSlugs.filter((slug): slug is string => typeof slug === "string" && slug.trim().length > 0))]
            : [],
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
