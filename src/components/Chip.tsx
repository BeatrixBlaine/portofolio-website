import type { ReactNode } from "react";

type Variant = "default" | "bright" | "accent" | "live";
type Size = "md" | "sm";

const variants: Record<Variant, string> = {
  default: "border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant",
  bright: "border-dark-outline-variant bg-dark-surface-container text-dark-on-surface",
  accent: "border-electric-indigo bg-dark-surface-container text-dark-primary",
  live: "border-dark-outline-variant bg-dark-surface-container text-status-emerald",
};

const sizes: Record<Size, string> = {
  md: "px-2.5 py-1",
  sm: "px-2 py-0.5",
};

export default function Chip({
  children,
  variant = "default",
  size = "md",
  className = "",
}: {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  return (
    <span
      className={`rounded-sm border font-mono text-mono-sm ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ChipList({
  items,
  variant = "default",
  size = "md",
  className = "",
}: {
  items: string[];
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  return (
    <ul className={`flex flex-wrap gap-gutter-sm ${className}`}>
      {items.map((item) => (
        <li key={item}>
          <Chip variant={variant} size={size}>
            {item}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
