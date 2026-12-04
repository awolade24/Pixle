"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type BagItem = {
  key: string;
  productSlug: string;
  quantity: number;
  size: string;
  length?: string;
  color: string;
  fit: string;
};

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
          const key = [
            item.productSlug,
            item.size,
            item.length ?? "",
            item.color,
            item.fit,
          ].join("::");
          const existingItem = state.items.find((lineItem) => lineItem.key === key);
          const items = existingItem
            ? state.items.map((lineItem) =>
                lineItem.key === key
                  ? { ...lineItem, quantity: lineItem.quantity + 1 }
                  : lineItem,
              )
            : [...state.items, { ...item, key, quantity: 1 }];

          return { items, isCartOpen: true };
        }),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.key !== key)
              : state.items.map((item) =>
                  item.key === key ? { ...item, quantity } : item,
                ),
        })),
      clearBag: () => set({ items: [] }),
      toggleWishlist: (slug) =>
        set((state) => ({
          wishlistSlugs: state.wishlistSlugs.includes(slug)
            ? state.wishlistSlugs.filter((item) => item !== slug)
            : [...state.wishlistSlugs, slug],
        })),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "pixzle-couture-bag",
      storage: createJSONStorage(() => window.localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        wishlistSlugs: state.wishlistSlugs,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
