"use client";

import { useEffect, useRef, useState } from "react";

// Fades and lifts its content in the first time it scrolls into view. List items inside it
// (ol > li, ul > li) follow one after another, see .reveal in globals.css.
// Server render and no-JS visitors get fully visible content. Blocks that are already on screen
// when the page loads are left alone, and prefers-reduced-motion skips the effect completely.
export default function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = state === "idle" ? "" : state === "hidden" ? "reveal reveal-hidden" : "reveal reveal-in";
  return (
    <div ref={ref} className={`${cls} ${className}`.trim()}>
      {children}
    </div>
  );
}
