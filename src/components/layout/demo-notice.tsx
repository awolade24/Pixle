"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function DemoNotice({ enabled }: { enabled: boolean }) {
  const [visible, setVisible] = useState(true);
  if (!enabled || !visible) return null;

  return (
    <aside className="relative flex min-h-9 items-center justify-center bg-noir px-12 text-center text-[10px] tracking-[0.12em] text-pearl">
      <p>Preview site: demo content. No real orders or payments.</p>
      <button
        aria-label="Dismiss preview notice"
        className="absolute right-4 inline-flex min-h-8 min-w-8 items-center justify-center"
        onClick={() => setVisible(false)}
        type="button"
      >
        <X aria-hidden="true" size={14} strokeWidth={1} />
      </button>
    </aside>
  );
}
