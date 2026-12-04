import Link from "next/link";

export default function NotFound() {
  return (
    <section className="surface-noir bg-noir px-6 py-24 text-pearl md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <p className="text-[9px] uppercase tracking-[0.18em] text-gold">404 / Not found</p>
        <h1 className="mt-5 max-w-3xl font-display text-5xl leading-tight tracking-[-0.04em] md:text-7xl">
          This page is not in the collection.
        </h1>
        <p className="mt-5 max-w-lg text-sm font-light leading-7 text-pearl/75">
          The address may have changed. Return to the house or continue browsing the pieces.
        </p>
        <Link className="mt-8 inline-flex min-h-12 items-center border border-gold bg-gold px-7 text-[9px] uppercase tracking-[0.15em] text-noir" href="/">
          Return home
        </Link>
      </div>
    </section>
  );
}
