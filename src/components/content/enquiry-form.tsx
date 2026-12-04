"use client";

import { useState } from "react";

type EnquiryKind = "bespoke" | "contact";

export function EnquiryForm({ kind }: { kind: EnquiryKind }) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          subject: formData.get("subject"),
          message: formData.get("message"),
          website: formData.get("website"),
        }),
      });
      const result = (await response.json()) as {
        reference?: string;
        error?: { message?: string };
      };
      if (!response.ok || !result.reference) {
        setMessage(
          result.error?.message ??
            "Your note could not be received. Please try again.",
        );
        return;
      }
      form.reset();
      setMessage(
        `Your note is recorded for this preview. Reference ${result.reference}.`,
      );
    } catch {
      setMessage("The enquiry service could not be reached. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" htmlFor={`${kind}-website`}>
        Leave this field blank
        <input autoComplete="off" id={`${kind}-website`} name="website" tabIndex={-1} />
      </label>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
          Name
          <input
            autoComplete="name"
            className="mt-2 min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm text-noir focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
            maxLength={100}
            name="name"
            required
          />
        </label>
        <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
          Email
          <input
            autoComplete="email"
            className="mt-2 min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm text-noir focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </label>
        <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
          Phone
          <input
            autoComplete="tel"
            className="mt-2 min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm text-noir focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
            maxLength={32}
            name="phone"
            type="tel"
          />
        </label>
        <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
          {kind === "bespoke" ? "Piece or occasion" : "Subject"}
          <input
            className="mt-2 min-h-12 w-full border border-noir/25 bg-transparent px-3 text-sm text-noir focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
            maxLength={120}
            name="subject"
            required
          />
        </label>
      </div>
      <label className="block text-[9px] uppercase tracking-[0.15em] text-charcoal">
        {kind === "bespoke" ? "A little about what you have in mind" : "Your note"}
        <textarea
          className="mt-2 min-h-36 w-full resize-y border border-noir/25 bg-transparent px-3 py-3 text-sm text-noir focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-noir"
          maxLength={4000}
          name="message"
          required
          rows={5}
        />
      </label>
      <div className="flex flex-col items-start gap-4">
        <button
          className="min-h-12 border border-noir bg-noir px-7 text-[9px] uppercase tracking-[0.16em] text-gold disabled:cursor-wait disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Sending note" : "Send your note"}
        </button>
        <p aria-live="polite" className="text-sm leading-6 text-charcoal" role="status">
          {message}
        </p>
        <p className="max-w-xl text-xs leading-5 text-charcoal">
          This preview stores enquiries locally for review. Connect a verified
          email or CRM provider before accepting client enquiries in production.
        </p>
      </div>
    </form>
  );
}
