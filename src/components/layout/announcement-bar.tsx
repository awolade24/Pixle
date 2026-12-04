"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside className="surface-noir relative flex min-h-10 items-center justify-center border-b border-gold px-12 text-center text-xs tracking-[0.12em] text-pearl">
      <p>Complimentary delivery over ₦150,000</p>
      <button
        aria-label="Dismiss announcement"
        className="absolute right-4 inline-flex min-h-8 min-w-8 items-center justify-center text-pearl"
        onClick={() => setIsVisible(false)}
        type="button"
      >
        <X aria-hidden="true" size={14} strokeWidth={1} />
      </button>
    </aside>
  );
}
