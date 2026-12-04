// Stylised admin-dashboard preview for the home page card (sample data, not real figures).
const bars = [
  { h: "h-12", on: false },
  { h: "h-16", on: false },
  { h: "h-20", on: true },
  { h: "h-14", on: false },
  { h: "h-24", on: true },
  { h: "h-20", on: true },
  { h: "h-16", on: false },
];

const bookings = [
  { id: "#NH-1003", room: "Deluxe Suite 304", guest: "Guest A", status: "CONFIRMED", tone: "text-status-emerald" },
  { id: "#NH-1002", room: "Executive King 501", guest: "Guest B", status: "PAID", tone: "text-status-emerald" },
  { id: "#NH-1001", room: "Standard Twin 202", guest: "Guest C", status: "REFUNDED", tone: "text-status-amber" },
];

export default function DashboardMock() {
  return (
    <div className="overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest">
      <div className="flex items-center justify-between gap-gutter-sm border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span className="font-mono text-mono-sm text-dark-primary">NawasenaHost Admin</span>
          <span className="hidden truncate font-mono text-mono-sm text-dark-on-surface-variant sm:inline">
            /dashboard · sample data
          </span>
        </div>
        <span className="rounded-sm bg-dark-surface-container px-2 py-0.5 font-mono text-mono-sm text-status-emerald">
          ROLE: ADMIN
        </span>
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg p-gutter-md md:p-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="rounded border border-dark-outline-variant bg-dark-surface-container-low p-3">
              <div className="font-mono text-mono-sm text-dark-on-surface-variant">Revenue</div>
              <div className="font-headline text-headline-sm tabular-nums text-dark-on-surface">IDR 3.1M</div>
            </div>
            <div className="rounded border border-dark-outline-variant bg-dark-surface-container-low p-3">
              <div className="font-mono text-mono-sm text-dark-on-surface-variant">Occupancy</div>
              <div className="font-headline text-headline-sm tabular-nums text-status-emerald">50.0%</div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm rounded border border-dark-outline-variant bg-dark-surface-container-low p-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-dark-on-surface">Revenue per day</span>
              <span className="font-mono text-mono-sm text-dark-primary">Chart.js</span>
            </div>
            <div className="flex h-24 items-end justify-between gap-2 pt-2" aria-hidden="true">
              {bars.map((bar, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t ${bar.h} ${bar.on ? "bg-electric-indigo" : "bg-dark-surface-container-high"}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded border border-dark-outline-variant bg-dark-surface-container-low lg:col-span-7">
          <div className="flex items-center justify-between border-b border-dark-outline-variant px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">Recent Bookings</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">Optimistic lock</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-b border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface-variant">
                  <th className="px-3 py-2 font-medium">Booking ID</th>
                  <th className="px-3 py-2 font-medium">Room</th>
                  <th className="px-3 py-2 font-medium">Guest</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant font-body text-body-sm text-dark-on-surface">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-3 py-2 font-mono text-mono-sm tabular-nums text-dark-primary">{b.id}</td>
                    <td className="px-3 py-2">{b.room}</td>
                    <td className="px-3 py-2">{b.guest}</td>
                    <td className="px-3 py-2">
                      <span className={`font-mono text-mono-sm ${b.tone}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
