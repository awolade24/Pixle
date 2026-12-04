export default function Loading() {
  return (
    <section
      aria-label="Loading page"
      className="min-h-[45vh] bg-pearl px-6 py-20 md:px-10 md:py-28"
      role="status"
    >
      <div className="mx-auto max-w-[1440px] animate-pulse">
        <div className="h-px w-16 bg-gold" />
        <p className="sr-only">Preparing the collection</p>
        <div aria-hidden="true" className="mt-8 h-10 max-w-xl bg-stone/50" />
        <div aria-hidden="true" className="mt-5 h-4 max-w-md bg-stone/40" />
      </div>
    </section>
  );
}
