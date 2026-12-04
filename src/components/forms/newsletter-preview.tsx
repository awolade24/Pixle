"use client";

import { useState } from "react";

export function NewsletterPreview() {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage("");
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json()) as {
        message?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        setMessage(result.error?.message ?? "Your address could not be saved.");
        return;
      }
      form.reset();
      setMessage(result.message ?? "Your address is recorded for this preview.");
    } catch {
      setMessage("The newsletter service could not be reached. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6 max-w-xl">
      <form
        className="flex border-b border-noir/40"
        id="newsletter"
        onSubmit={submit}
      >
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          autoComplete="email"
          className="min-h-12 min-w-0 flex-1 bg-transparent px-1 text-sm text-noir placeholder:text-charcoal focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
          id="newsletter-email"
          name="email"
          placeholder="Your email address"
          required
          type="email"
        />
        <button
          className="px-3 text-[10px] uppercase tracking-[0.15em] text-noir disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Joining" : "Join the list"}
        </button>
      </form>
      <p aria-live="polite" className="mt-2 text-xs leading-5 text-charcoal" role="status">
        {message}
      </p>
      <p className="mt-2 text-xs leading-5 text-charcoal">
        Sign-ups are stored locally in this preview; no newsletter is sent.
      </p>
    </div>
  );
}
