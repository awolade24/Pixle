"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="surface-noir bg-noir px-6 py-24 text-pearl md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <p className="text-[9px] uppercase tracking-[0.18em] text-gold">
          A moment / Please try again
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-5xl tracking-[-0.04em] md:text-7xl">
          This page could not be prepared.
        </h1>
        <p className="mt-5 max-w-lg text-sm font-light leading-7 text-pearl/75">
          Your selection remains safe. Try once more, or return to the collection.
        </p>
        <button
          className="mt-8 min-h-12 border border-gold bg-gold px-7 text-[9px] uppercase tracking-[0.15em] text-noir"
          onClick={reset}
          type="button"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
