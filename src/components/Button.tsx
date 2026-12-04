import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "./Icon";

type Variant = "primary" | "secondary";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright";

const variants: Record<Variant, string> = {
  primary: "bg-light-primary text-light-on-primary hover:bg-light-primary-container",
  secondary:
    "border border-dark-outline bg-dark-surface-container-low text-dark-on-surface hover:border-electric-indigo-bright hover:bg-dark-surface-container",
};

const sizes: Record<Size, string> = {
  md: "px-gutter-md py-2.5",
  lg: "px-gutter-lg py-3",
};

interface Props {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  /** Material Symbols icon name shown after the label */
  icon?: string;
  /** Material Symbols icon name shown before the label */
  iconBefore?: string;
  download?: boolean;
  className?: string;
}

export default function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  icon,
  iconBefore,
  download,
  className = "",
}: Props) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const content = (
    <>
      {iconBefore && <Icon name={iconBefore} className="text-[18px]" />}
      <span>{children}</span>
      {icon && <Icon name={icon} className="text-[18px]" />}
    </>
  );

  if (download) {
    return (
      <a href={href} download className={classes}>
        {content}
      </a>
    );
  }

  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={classes}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}
