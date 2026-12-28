"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Icon from "../Icon";
import { site } from "@/data/site";

const field =
  "w-full rounded border border-dark-outline-variant bg-dark-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-electric-indigo-bright focus:outline-none focus:ring-1 focus:ring-electric-indigo-bright";

// Sends the message through Formspree (https://formspree.io), so it lands in the inbox without opening
// the visitor's email app. Setup: create a form there and set NEXT_PUBLIC_FORMSPREE_ID (the part after
// /f/ in its URL) in .env.local and in Vercel. Without it the form falls back to a prefilled mailto: link.
const FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID;

type Status = "idle" | "sending" | "sent" | "error" | "mailto";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    // Hidden field that real visitors never fill in: if a bot did, pretend it worked and send nothing.
    if (String(data.get("_gotcha") ?? "") !== "") {
      setStatus("sent");
      form.reset();
      return;
    }

    if (!FORMSPREE_ID) {
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus("mailto");
      form.reset();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message, _subject: `Portfolio message from ${name}` }),
      });
      if (!response.ok) throw new Error(`Formspree answered ${response.status}`);
      setStatus("sent");
      form.reset(); // only cleared once the message really went out
    } catch {
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-gutter-md rounded-lg border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg md:p-gutter-xl lg:col-span-7"
    >
      {/* spam trap, hidden from people and screen readers */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-dark-on-surface">Name</span>
          <input type="text" name="name" required autoComplete="name" placeholder="Your name" className={field} />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-dark-on-surface">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            className={field}
          />
        </label>
      </div>

      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-lg text-dark-on-surface">Message</span>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Tell me about your backend system, role, or project..."
          className={field}
        />
      </label>

      <div className="flex flex-col-reverse items-stretch justify-between gap-gutter-md pt-gutter-xs sm:flex-row sm:items-center">
        <span
          role="status"
          className={`font-mono text-mono-sm ${status === "error" ? "text-dark-error" : "text-status-emerald"}`}
        >
          {status === "sending" && "Sending…"}
          {status === "sent" && "Message sent. Thank you!"}
          {status === "mailto" && "Opening your email app…"}
          {status === "error" && (
            <>
              Could not send. Please try again, or email{" "}
              <a href={`mailto:${site.email}`} className="underline">
                {site.email}
              </a>
              .
            </>
          )}
        </span>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex shrink-0 items-center justify-center gap-gutter-sm whitespace-nowrap rounded bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto"
        >
          <span>{sending ? "Sending…" : "Send Message"}</span>
          <Icon name={sending ? "hourglass_top" : "send"} className="text-[18px]" />
        </button>
      </div>
    </form>
  );
}
