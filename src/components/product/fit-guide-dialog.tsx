"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const measurements = [
  ["S", "36–38", "35–37", "29–31"],
  ["M", "38–40", "37–39", "31–33"],
  ["L", "40–42", "39–41", "33–35"],
  ["XL", "42–44", "41–43", "35–37"],
  ["XXL", "44–46", "43–45", "37–39"],
];

export function FitGuideDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8">
      <button
        aria-label="Close fit guide"
        className="absolute inset-0 h-full w-full bg-noir/65"
        onClick={onClose}
        type="button"
      />
      <section
        aria-labelledby="fit-guide-title"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-pearl p-6 sm:p-10"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.16em] text-charcoal">
              Pixzle Couture / Fit guide
            </p>
            <h2
              className="mt-3 font-display text-4xl tracking-[-0.04em]"
              id="fit-guide-title"
            >
              Find your measure.
            </h2>
          </div>
          <button
            aria-label="Close fit guide"
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} strokeWidth={1.2} />
          </button>
        </div>

        <p className="mt-5 max-w-2xl text-sm font-light leading-6 text-charcoal">
          Use these body measurements as a starting point. Measure around the
          chest and waist without pulling the tape tight. If you are between
          sizes, consider the preferred fit and fabric weight.
        </p>

        <div className="mt-7 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <caption className="sr-only">
              Garment size guide in inches
            </caption>
            <thead>
              <tr className="border-y border-noir/20 text-[9px] uppercase tracking-[0.12em]">
                <th className="py-4 pr-3 font-normal">Size</th>
                <th className="px-3 py-4 font-normal">Chest / in</th>
                <th className="px-3 py-4 font-normal">Waist / in</th>
                <th className="px-3 py-4 font-normal">Hip / in</th>
              </tr>
            </thead>
            <tbody>
              {measurements.map((row) => (
                <tr className="border-b border-noir/10 text-sm" key={row[0]}>
                  {row.map((cell, index) => (
                    <td className="px-3 py-4 first:pl-0" key={`${row[0]}-${index}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 border-t border-noir/15 pt-6">
          <h3 className="font-display text-2xl">How it should fit</h3>
          <p className="mt-3 max-w-2xl text-sm font-light leading-6 text-charcoal">
            A slim fit sits closer through the chest and waist. Regular allows
            natural movement without excess cloth. Relaxed is intentionally easy
            through the body. For made-to-measure guidance, speak with the
            atelier.
          </p>
          <a
            className="link-underline mt-4 inline-block text-[10px] uppercase tracking-[0.14em]"
            href="/bespoke"
          >
            Ask the atelier
          </a>
        </div>
      </section>
    </div>
  );
}
