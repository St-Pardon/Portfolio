"use client";

import { FormEvent, useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message ?? "Something went wrong — try again.");
      }
      form.reset();
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const inputStyle =
    "w-full border border-hairline bg-graphite px-3 py-2.5 text-fg outline-none placeholder:text-ash/60 focus:border-accent";

  if (status === "sent") {
    return (
      <div className="border border-ok/40 bg-ok/5 p-6 font-mono text-sm">
        <p className="text-ok">201 Created — message delivered.</p>
        <p className="mt-2 text-ash">
          Thanks for reaching out. I read everything and reply fast.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          name="name"
          placeholder="Your name"
          required
          maxLength={100}
          className={inputStyle}
        />
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          className={inputStyle}
        />
      </div>
      <input
        name="subject"
        placeholder="Subject (optional)"
        maxLength={200}
        className={inputStyle}
      />
      <textarea
        name="body"
        placeholder="What are we building?"
        required
        rows={5}
        maxLength={5000}
        className={inputStyle}
      />
      {error && (
        <p className="font-mono text-sm text-signal">✗ {error}</p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="bg-accent px-6 py-3 font-semibold text-tar transition-colors hover:bg-accent-hot disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
