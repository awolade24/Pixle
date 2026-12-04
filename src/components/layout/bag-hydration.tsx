"use client";

import { useEffect } from "react";
import { useBagStore } from "@/store/bag-store";

export function BagHydration() {
  useEffect(() => {
    void useBagStore.persist.rehydrate();
  }, []);

  return null;
}
