import Button from "@/components/Button";

export default function NotFound() {
  return (
    <section className="container-page section-y">
      <div className="flex flex-col items-start gap-gutter-lg">
        <span className="font-mono text-mono-sm text-dark-primary">404 / NOT FOUND</span>
        <h1 className="font-display text-display-lg-mobile text-dark-on-surface md:text-display-lg">
          This page doesn&apos;t exist.
        </h1>
        <p className="max-w-prose font-body text-body-lg text-dark-on-surface-variant">
          The link may be broken or the page may have moved.
        </p>
        <Button href="/" icon="arrow_forward" size="lg">
          Back to home
        </Button>
      </div>
    </section>
  );
}
