"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Icon from "../Icon";
import { site } from "@/data/site";

const field =
  "w-full rounded border border-dark-outline-variant bg-dark-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-electric-indigo-bright focus:outline-none focus:ring-1 focus:ring-electric-indigo-bright";

// No backend needed: submitting opens the visitor's email app with the message prefilled.
// To send directly from the site later, swap handleSubmit for a fetch() to /api/contact
// (Resend, Formspree, etc.).
export default function ContactForm() {
  const [opened, setOpened] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;

    setOpened(true);
    form.reset();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-gutter-md rounded-lg border border-dark-outline-variant bg-dark-surface-container-low p-gutter-lg md:p-gutter-xl lg:col-span-7"
    >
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
        <span role="status" className="font-mono text-mono-sm text-status-emerald">
          {opened ? "Opening your email app…" : ""}
        </span>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright sm:ml-auto"
        >
          <span>Send Message</span>
          <Icon name="send" className="text-[18px]" />
        </button>
      </div>
    </form>
  );
}
