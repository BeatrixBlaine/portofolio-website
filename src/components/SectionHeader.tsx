export default function SectionHeader({
  eyebrow,
  title,
  level = "h2",
  className = "mb-gutter-xl",
}: {
  eyebrow: string;
  title: string;
  level?: "h2" | "h3";
  className?: string;
}) {
  const Heading = level;
  const size =
    level === "h2"
      ? "text-headline-lg-mobile md:text-headline-lg"
      : "text-headline-md";

  return (
    <div className={`flex flex-col gap-gutter-xs ${className}`}>
      <span className="font-mono text-mono-sm text-dark-primary">{eyebrow}</span>
      <Heading className={`font-headline text-dark-on-surface ${size}`}>{title}</Heading>
    </div>
  );
}
