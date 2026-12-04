"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon, { GithubIcon } from "./Icon";
import { navLinks, site } from "@/data/site";

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // close the mobile menu after navigating
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // highlight the section in view on the home page; "Projects" on project pages
  useEffect(() => {
    if (!isHome) {
      setActive(pathname.startsWith("/projects") ? "projects" : null);
      return;
    }

    const ids = ["hero", ...navLinks.map((l) => l.id)];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, isHome]);

  const linkClass = (id: string) =>
    `font-label text-label-lg transition-colors duration-state-change ${
      active === id ? "text-dark-primary" : "text-dark-on-surface-variant hover:text-dark-on-surface"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-dark-outline-variant bg-dark-surface/95">
      <div className="container-page flex h-16 items-center justify-between gap-gutter-lg">
        <Link
          href="/"
          className="inline-flex items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded border border-electric-indigo bg-dark-surface-container font-headline text-title-md text-dark-primary">
            {site.initials}
          </span>
          <span className="font-mono text-mono-md text-dark-on-surface">{site.name}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-xl md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.id}
              href={`/#${link.id}`}
              aria-current={active === link.id ? "true" : undefined}
              className={linkClass(link.id)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-gutter-sm md:flex">
          <a
            href={site.cv}
            download
            className="inline-flex items-center justify-center gap-gutter-sm rounded border border-dark-outline bg-dark-surface-container px-gutter-md py-2 font-label text-label-lg text-dark-on-surface transition-colors duration-state-change ease-state-change hover:border-electric-indigo-bright hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright"
          >
            <Icon name="download" className="text-[18px]" />
            <span>Download CV</span>
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`GitHub profile (${site.githubLabel})`}
            className="inline-flex h-10 w-10 items-center justify-center rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface transition-colors duration-state-change ease-state-change hover:border-electric-indigo-bright hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright"
          >
            <GithubIcon />
          </a>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface md:hidden"
        >
          <Icon name={open ? "close" : "menu"} className="text-[20px]" />
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-dark-outline-variant bg-dark-surface md:hidden">
          <nav aria-label="Mobile navigation" className="container-page flex flex-col py-gutter-md">
            {navLinks.map((link) => (
              <Link
                key={link.id}
                href={`/#${link.id}`}
                onClick={() => setOpen(false)}
                className={`border-b border-dark-outline-variant py-3 ${linkClass(link.id)}`}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-gutter-sm pt-gutter-md">
              <a
                href={site.cv}
                download
                className="inline-flex flex-1 items-center justify-center gap-gutter-sm rounded border border-dark-outline bg-dark-surface-container px-gutter-md py-2.5 font-label text-label-lg text-dark-on-surface"
              >
                <Icon name="download" className="text-[18px]" />
                <span>Download CV</span>
              </a>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface"
              >
                <GithubIcon />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
