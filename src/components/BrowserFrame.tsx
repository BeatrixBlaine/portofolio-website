import type { ReactNode } from "react";

// Browser-chrome wrapper used for the product previews.
// "app" = light admin UI, "bakery" = warm cream palette reserved for the bakery project.
const themes = {
  app: {
    outer: "border-dark-outline-variant bg-light-surface text-light-on-surface",
    bar: "border-light-outline-variant bg-light-surface-container",
    dot: "bg-light-outline-variant",
    url: "bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant",
    right: "text-light-primary",
  },
  bakery: {
    outer: "border-dark-outline-variant bg-bakery-cream text-bakery-ink",
    bar: "border-bakery-border bg-bakery-surface",
    dot: "bg-bakery-border",
    url: "bg-bakery-cream border-bakery-border text-bakery-muted",
    right: "text-bakery-accent",
  },
} as const;

export default function BrowserFrame({
  variant,
  url,
  right,
  children,
}: {
  variant: keyof typeof themes;
  url: string;
  right?: string;
  children: ReactNode;
}) {
  const t = themes[variant];
  return (
    <div className={`overflow-hidden rounded-lg border ${t.outer}`}>
      <div className={`flex items-center justify-between gap-gutter-sm border-b px-gutter-md py-2.5 ${t.bar}`}>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className={`h-2.5 w-2.5 rounded-full ${t.dot}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${t.dot}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${t.dot}`} />
        </div>
        <span className={`truncate rounded border px-3 py-0.5 font-mono text-mono-sm ${t.url}`}>{url}</span>
        <span className={`hidden font-mono text-mono-sm sm:inline ${t.right}`}>{right ?? ""}</span>
      </div>
      {children}
    </div>
  );
}
