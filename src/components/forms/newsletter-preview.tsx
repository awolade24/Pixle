"use client";

export function NewsletterPreview() {
  return (
    <form
      action="#newsletter"
      className="mt-6 flex max-w-xl border-b border-noir/40"
      id="newsletter"
      onSubmit={(event) => {
        event.preventDefault();
        const status = event.currentTarget.querySelector("[role='status']");
        if (status) {
          status.textContent =
            "Newsletter sign-up is not connected yet. Your address has not been saved.";
        }
      }}
    >
      <label className="sr-only" htmlFor="newsletter-email">
        Email address
      </label>
      <input
        autoComplete="email"
        className="min-h-12 min-w-0 flex-1 bg-transparent px-1 text-sm text-noir placeholder:text-taupe"
        id="newsletter-email"
        name="email"
        placeholder="Your email address"
        required
        type="email"
      />
      <button
        className="px-3 text-[10px] uppercase tracking-[0.15em] text-noir"
        type="submit"
      >
        Join the list
      </button>
      <span aria-live="polite" className="sr-only" role="status" />
    </form>
  );
}
