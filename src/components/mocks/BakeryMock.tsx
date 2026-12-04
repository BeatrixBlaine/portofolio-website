import BrowserFrame from "../BrowserFrame";

// Warm cream mini-mockup of the bakery site for the home page card.
export default function BakeryMock() {
  return (
    <BrowserFrame variant="bakery" url="blondthebakery.com" right="Cart (2)">
      <div className="flex flex-col gap-gutter-md p-gutter-md md:p-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm border-b border-bakery-border pb-gutter-sm">
          <div>
            <div className="font-headline text-headline-sm text-bakery-ink">BLOND BAKERY</div>
            <div className="font-body text-body-sm text-bakery-muted">Freshly baked sourdough &amp; pastries</div>
          </div>
          <span className="rounded bg-bakery-accent px-3 py-1.5 font-label text-label-lg text-light-on-primary">
            Pre-Order
          </span>
        </div>

        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <div className="rounded border border-bakery-border bg-bakery-surface p-3">
            <div className="font-title text-title-md text-bakery-ink">Country Sourdough</div>
            <div className="font-body text-body-sm text-bakery-muted">Natural levain loaf</div>
          </div>
          <div className="rounded border border-bakery-border bg-bakery-surface p-3">
            <div className="font-title text-title-md text-bakery-ink">Cinnamon Bun</div>
            <div className="font-body text-body-sm text-bakery-muted">Baked fresh for pickup</div>
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded border border-bakery-border bg-bakery-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-body text-body-sm text-bakery-ink">Pickup slot · Google Maps pinned</span>
          <span className="font-mono text-mono-sm text-bakery-accent">Order via WhatsApp →</span>
        </div>
      </div>
    </BrowserFrame>
  );
}
