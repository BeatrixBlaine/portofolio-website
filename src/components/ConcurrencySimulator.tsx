"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

// Concurrency simulator for the NawasenaHost case study: two guests confirm a payment for the same room at once.
// It follows availability-service: AvailabilityServiceImpl.createBooking runs in one transaction, takes
// RoomInventoryRepository.lockRange (PESSIMISTIC_WRITE on the hotel's inventory rows for the dates), re-checks
// isAvailable, then inserts the availability rows. The unique key uk_room_date (room_id, date) is the last safety net.
// Nothing here talks to a server: it is a front-end animation driven by the data below.

type Lane = "A" | "B" | "DB";
type Tone = "ok" | "warn" | "error";
type Lock = "free" | "A" | "B" | "none" | "off";
type Outcome = "pending" | "waiting" | "confirmed" | "refused";
type Guest = "A" | "B";

interface Step {
  lane: Lane;
  text: string;
  tone?: Tone;
  /** This step is stuck waiting for something. */
  wait?: boolean;
  lock?: Lock;
  a?: Outcome;
  b?: Outcome;
  /** A guest now holds this room for the nights. */
  book?: { room: number; by: Guest };
  /** Last reply of availability-service. */
  http?: number;
}

interface Scenario {
  id: string;
  tab: string;
  blurb: string;
  rooms: number[];
  roomA: number;
  roomB: number;
  initialLock: Lock;
  steps: Step[];
  result: { tone: Tone; text: string };
}

const CONFIRM_A = "Confirm payment: booking-service asks availability-service to reserve the nights (createBooking)";

const SCENARIOS: Scenario[] = [
  {
    id: "same",
    tab: "Same room",
    blurb:
      "Both guests have a PENDING booking for room 12 (creating a booking only reads availability, so both passed). They press Confirm payment at the same moment.",
    rooms: [12],
    roomA: 12,
    roomB: 12,
    initialLock: "free",
    steps: [
      { lane: "A", text: CONFIRM_A },
      { lane: "B", text: "Confirm payment, a few milliseconds later: the same call for the same room and nights" },
      {
        lane: "DB",
        text: "A's transaction starts: lockRange(hotel, check-in, check-out) runs SELECT … FOR UPDATE on the hotel's inventory rows for those nights",
        tone: "ok",
        lock: "A",
      },
      {
        lane: "DB",
        text: "B's transaction needs the same rows, so it waits for A's lock",
        tone: "warn",
        wait: true,
        b: "waiting",
      },
      { lane: "DB", text: "A re-checks isAvailable(room 12): no BOOKED rows yet, the room is free", tone: "ok" },
      {
        lane: "DB",
        text: "A inserts the availability rows (room 12, each night, BOOKED) and updates the reserved counts",
        book: { room: 12, by: "A" },
      },
      { lane: "DB", text: "A's transaction commits and the lock is released", lock: "free" },
      {
        lane: "A",
        text: "availability-service answers 200: the booking becomes CONFIRMED and the payment SUCCESS",
        tone: "ok",
        a: "confirmed",
        http: 200,
      },
      { lane: "DB", text: "B gets the lock. Its lockRange now returns the rows", lock: "B", b: "pending" },
      {
        lane: "DB",
        text: "B re-checks isAvailable(room 12): the nights are BOOKED, so it throws RoomNotAvailableException",
        tone: "error",
      },
      {
        lane: "DB",
        text: "B's transaction rolls back, the lock is released and availability-service answers 409 Conflict",
        tone: "error",
        lock: "free",
        http: 409,
      },
      {
        lane: "B",
        text: "Not confirmed: the booking stays PENDING and the payment is never set to SUCCESS",
        tone: "error",
        b: "refused",
      },
    ],
    result: { tone: "ok", text: "One guest holds the room. The other is refused cleanly. No double booking." },
  },
  {
    id: "different",
    tab: "Different rooms",
    blurb:
      "Guest A confirms room 12 and guest B confirms room 15, same hotel, same nights. Different rooms, so both should succeed.",
    rooms: [12, 15],
    roomA: 12,
    roomB: 15,
    initialLock: "free",
    steps: [
      { lane: "A", text: CONFIRM_A },
      { lane: "B", text: "Confirm payment for room 15: the same call for another room, same hotel and nights" },
      {
        lane: "DB",
        text: "A's transaction: lockRange runs SELECT … FOR UPDATE on the hotel's inventory rows for those nights",
        tone: "ok",
        lock: "A",
      },
      {
        lane: "DB",
        text: "B needs the same rows. The lock is per hotel and night, not per room, so B waits even though room 15 is free",
        tone: "warn",
        wait: true,
        b: "waiting",
      },
      { lane: "DB", text: "A re-checks isAvailable(room 12): free", tone: "ok" },
      {
        lane: "DB",
        text: "A inserts the availability rows for room 12 and updates the reserved counts",
        book: { room: 12, by: "A" },
      },
      { lane: "DB", text: "A commits and the lock is released", lock: "free" },
      {
        lane: "A",
        text: "availability-service answers 200: booking CONFIRMED, payment SUCCESS",
        tone: "ok",
        a: "confirmed",
        http: 200,
      },
      { lane: "DB", text: "B gets the lock", lock: "B", b: "pending" },
      { lane: "DB", text: "B re-checks isAvailable(room 15): free", tone: "ok" },
      {
        lane: "DB",
        text: "B inserts the availability rows for room 15 and updates the reserved counts",
        book: { room: 15, by: "B" },
      },
      { lane: "DB", text: "B commits and the lock is released", lock: "free" },
      {
        lane: "B",
        text: "availability-service answers 200: booking CONFIRMED, payment SUCCESS",
        tone: "ok",
        b: "confirmed",
        http: 200,
      },
    ],
    result: {
      tone: "ok",
      text: "Both confirmed. The price of the hotel-wide lock is that bookings of one hotel and dates queue up, a safe trade for correctness.",
    },
  },
  {
    id: "net",
    tab: "Safety net",
    blurb:
      "Edge case from the code comment: when the hotel has no inventory rows yet, there is nothing to lock. Both guests confirm room 12 together.",
    rooms: [12],
    roomA: 12,
    roomB: 12,
    initialLock: "free",
    steps: [
      { lane: "A", text: CONFIRM_A },
      { lane: "B", text: "Confirm payment for the same room and nights, at the same moment" },
      {
        lane: "DB",
        text: "A: lockRange finds no inventory rows for those nights, so nothing is locked",
        tone: "warn",
        lock: "none",
      },
      { lane: "DB", text: "B: lockRange finds no rows either, nothing is locked", tone: "warn" },
      { lane: "DB", text: "A re-checks isAvailable(room 12): free", tone: "ok" },
      {
        lane: "DB",
        text: "B re-checks isAvailable(room 12): free too, because A has not committed yet",
        tone: "warn",
      },
      {
        lane: "DB",
        text: "A inserts availability (room 12, each night, BOOKED), not committed yet",
        book: { room: 12, by: "A" },
      },
      {
        lane: "DB",
        text: "B inserts the same (room_id, date) keys. The unique key uk_room_date makes B wait for A",
        tone: "warn",
        wait: true,
        b: "waiting",
      },
      { lane: "DB", text: "A commits", tone: "ok" },
      {
        lane: "A",
        text: "availability-service answers 200: booking CONFIRMED, payment SUCCESS",
        tone: "ok",
        a: "confirmed",
        http: 200,
      },
      {
        lane: "DB",
        text: "B's insert fails: duplicate key (room_id, date) raises DataIntegrityViolationException and the transaction rolls back",
        tone: "error",
      },
      {
        lane: "DB",
        text: "The exception handler answers 409 Conflict: the room was just booked or changed by someone else",
        tone: "error",
        http: 409,
      },
      {
        lane: "B",
        text: "Not confirmed: the booking stays PENDING and the payment is never set to SUCCESS",
        tone: "error",
        b: "refused",
      },
    ],
    result: {
      tone: "ok",
      text: "Even with no lock, the database refuses the second row. That is why the unique key exists.",
    },
  },
  {
    id: "none",
    tab: "No protection (what-if)",
    blurb:
      "What-if, not how NawasenaHost works: imagine availability-service with no row lock and no unique key, just check then insert.",
    rooms: [12],
    roomA: 12,
    roomB: 12,
    initialLock: "off",
    steps: [
      { lane: "A", text: CONFIRM_A },
      { lane: "B", text: "Confirm payment for the same room and nights, at the same moment" },
      { lane: "DB", text: "A checks isAvailable(room 12): free", tone: "ok" },
      {
        lane: "DB",
        text: "B checks isAvailable(room 12): also free, because A has not inserted anything yet",
        tone: "warn",
      },
      {
        lane: "DB",
        text: "A inserts availability (room 12, each night, BOOKED)",
        book: { room: 12, by: "A" },
      },
      {
        lane: "DB",
        text: "B inserts the same nights. Nothing stops it: there is no lock and no unique key in this what-if",
        tone: "error",
        book: { room: 12, by: "B" },
      },
      {
        lane: "A",
        text: "Booking CONFIRMED, payment SUCCESS",
        tone: "ok",
        a: "confirmed",
        http: 200,
      },
      {
        lane: "B",
        text: "Booking CONFIRMED, payment SUCCESS. Two guests now hold the same room",
        tone: "error",
        b: "confirmed",
        http: 200,
      },
    ],
    result: {
      tone: "error",
      text: "Double booking. This is the bug that the lock, the re-check and the unique key exist to prevent.",
    },
  },
];

const LANE_COL: Record<Lane, string> = {
  A: "md:col-start-1",
  DB: "md:col-start-2",
  B: "md:col-start-3",
};

const LANE_LABEL: Record<Lane, string> = { A: "Guest A", DB: "availability-service · MySQL", B: "Guest B" };

// Full class names are written out so Tailwind can see them.
const TONE_TEXT: Record<Tone | "base", string> = {
  base: "text-dark-primary",
  ok: "text-status-emerald",
  warn: "text-status-amber",
  error: "text-dark-error",
};

const OUTCOME: Record<Outcome, { label: string; cls: string }> = {
  pending: { label: "PENDING", cls: "text-dark-on-surface-variant" },
  waiting: { label: "WAITING", cls: "text-status-amber" },
  confirmed: { label: "CONFIRMED", cls: "text-status-emerald" },
  refused: { label: "NOT CONFIRMED", cls: "text-dark-error" },
};

const LOCK_TEXT: Record<Lock, { label: string; cls: string }> = {
  free: { label: "free", cls: "text-dark-on-surface-variant" },
  A: { label: "held by Guest A", cls: "text-dark-primary" },
  B: { label: "held by Guest B", cls: "text-dark-primary" },
  none: { label: "no rows to lock", cls: "text-status-amber" },
  off: { label: "not used (what-if)", cls: "text-dark-error" },
};

const REPO_SNIPPET = `// RoomInventoryRepository
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select i from RoomInventory i where i.hotelId = :hotelId " +
       "and i.date >= :startDate and i.date < :endDate order by i.date asc")
List<RoomInventory> lockRange(int hotelId, LocalDate startDate, LocalDate endDate);

// AvailabilityServiceImpl (condensed)
@Transactional
public List<Availability> createBooking(int roomId, LocalDate in, LocalDate out) {
    roomInventoryRepository.lockRange(hotelId, in, out);   // 1. waits for other bookings
    if (!isAvailable(roomId, in, out))                      // 2. re-check inside the lock
        throw new RoomNotAvailableException(...);           //    -> 409
    availabilityRepository.saveAll(bookedRows);             // 3. unique (room_id, date)
}`;

export default function ConcurrencySimulator() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "done">("idle");
  const [index, setIndex] = useState(-1);
  const [reduced, setReduced] = useState(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const last = scenario.steps.length - 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // auto-play: show the next step after a pause long enough to read the current one
  useEffect(() => {
    if (status !== "running" || index < 0) return;
    const timer = window.setTimeout(() => {
      if (index >= last) setStatus("done");
      else setIndex(index + 1);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [status, index, last]);

  useEffect(() => {
    if (index >= last && status === "paused") setStatus("done");
  }, [index, last, status]);

  function run() {
    if (status === "running") {
      setStatus("paused");
      return;
    }
    if (status === "done" || index < 0) setIndex(0);
    setStatus("running");
  }

  function step() {
    if (status === "running") {
      setStatus("paused");
      return;
    }
    if (status === "idle" || status === "done") {
      setIndex(0);
      setStatus("paused");
      return;
    }
    setIndex(Math.min(index + 1, last));
  }

  function choose(id: string) {
    if (id === scenarioId) return;
    setScenarioId(id);
    setIndex(-1);
    setStatus("idle");
  }

  // state after the current step
  let lock: Lock = scenario.initialLock;
  let a: Outcome = "pending";
  let b: Outcome = "pending";
  let http: number | undefined;
  const holders: Record<number, Guest[]> = {};
  for (let i = 0; i <= index; i++) {
    const s = scenario.steps[i];
    if (s.lock) lock = s.lock;
    if (s.a) a = s.a;
    if (s.b) b = s.b;
    if (s.http) http = s.http;
    if (s.book) holders[s.book.room] = [...(holders[s.book.room] ?? []), s.book.by];
  }

  const finished = status === "done" && index >= last;
  const current = index >= 0 ? scenario.steps[index] : undefined;
  const waiting = current?.wait === true && status !== "done";

  const playLabel = status === "running" ? "Pause" : status === "paused" ? "Resume" : status === "done" ? "Replay" : "Run";
  const playIcon = status === "running" ? "pause" : status === "done" ? "replay" : "play_arrow";

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-dark-primary">TRY IT / CONCURRENCY</span>
        <h2 className="font-headline text-headline-md text-dark-on-surface">Two guests, one room.</h2>
        <p className="max-w-3xl text-pretty font-body text-body-md text-dark-on-surface-variant">
          Creating a booking only reads availability, so two guests can both hold a PENDING booking for the same room.
          The race is decided when their payments are confirmed and availability-service reserves the nights. Step
          through what the database does, scenario by scenario.
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Scenario" className="flex flex-wrap gap-gutter-sm">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === scenarioId}
              onClick={() => choose(s.id)}
              className={`rounded border px-gutter-md py-2 font-label text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright ${
                s.id === scenarioId
                  ? "border-electric-indigo bg-dark-surface-container-high text-dark-primary"
                  : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-electric-indigo-bright hover:text-dark-on-surface"
              }`}
            >
              {s.tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={run}
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright"
          >
            <Icon name={playIcon} className="text-[18px]" />
            <span>{playLabel}</span>
          </button>
          <button
            type="button"
            onClick={step}
            disabled={status === "running"}
            className="inline-flex items-center justify-center gap-gutter-sm rounded border border-dark-outline bg-dark-surface-container-low px-gutter-lg py-3 font-label text-label-lg text-dark-on-surface transition-colors hover:border-electric-indigo-bright hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon name="skip_next" className="text-[18px]" />
            <span>Next step</span>
          </button>
        </div>
      </div>

      <p className="font-body text-body-sm text-dark-on-surface-variant">{scenario.blurb}</p>

      <div className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        {/* timeline */}
        <div className="flex min-h-[320px] flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest xl:col-span-8">
          <div className="hidden grid-cols-3 border-b border-dark-outline-variant bg-dark-surface-container-low md:grid">
            {(["A", "DB", "B"] as Lane[]).map((lane) => (
              <span key={lane} className="px-gutter-md py-2.5 font-mono text-mono-sm text-dark-on-surface">
                {LANE_LABEL[lane]}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5 md:hidden">
            <span className="font-mono text-mono-sm text-dark-on-surface">Timeline</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              {Math.max(index + 1, 0)} / {scenario.steps.length}
            </span>
          </div>

          {index < 0 ? (
            <p className="p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
              Press &ldquo;Run&rdquo; to play it, or &ldquo;Next step&rdquo; to go one step at a time.
            </p>
          ) : (
            <ol
              role="log"
              aria-live="polite"
              className="flex flex-col gap-1 p-gutter-sm"
            >
              {scenario.steps.slice(0, index + 1).map((s, i) => {
                const latest = i === index;
                const tone = TONE_TEXT[s.tone ?? "base"];
                return (
                  <li
                    key={i}
                    className={`rounded-sm px-2 py-1.5 font-mono text-mono-sm md:grid md:grid-cols-3 md:gap-gutter-sm ${
                      latest ? "bg-dark-surface-container" : ""
                    }`}
                  >
                    <span className={`flex gap-2 ${LANE_COL[s.lane]}`}>
                      <span className="tabular-nums text-dark-on-surface-variant">{String(i + 1).padStart(2, "0")}</span>
                      <span
                        className={`min-w-0 rounded-sm border px-2 py-1 ${
                          s.wait ? "border-dashed border-status-amber" : "border-dark-outline-variant"
                        } ${latest ? "bg-dark-surface-container-high" : "bg-dark-surface-container-low"}`}
                      >
                        <span className={`${tone}`}>
                          {s.wait && (
                            <Icon
                              name="hourglass_top"
                              className={`mr-1 align-middle text-[14px] ${latest && !reduced ? "animate-spin" : ""}`}
                            />
                          )}
                          <span className="md:hidden">{LANE_LABEL[s.lane]}: </span>
                        </span>
                        <span className="text-dark-on-surface">{s.text}</span>
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* state */}
        <div className="flex flex-col gap-gutter-md xl:col-span-4">
          <div className="flex flex-col gap-gutter-sm rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest p-gutter-md font-mono text-mono-sm">
            <span className="text-dark-on-surface">Database state</span>

            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="text-dark-on-surface-variant">inventory row lock</span>
              <span className={`flex items-center gap-1 ${LOCK_TEXT[lock].cls}`}>
                <Icon name={lock === "A" || lock === "B" ? "lock" : "lock_open"} className="text-[14px]" />
                {LOCK_TEXT[lock].label}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-dark-on-surface-variant">rooms for the nights</span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {scenario.rooms.map((room) => {
                  const who = holders[room] ?? [];
                  const double = who.length > 1;
                  return (
                    <div
                      key={room}
                      className={`rounded-sm border px-2.5 py-1.5 transition-colors ${
                        double
                          ? "border-dark-error text-dark-error"
                          : who.length === 1
                            ? "border-status-emerald text-status-emerald"
                            : "border-dark-outline-variant text-dark-on-surface-variant"
                      }`}
                    >
                      <div className="text-dark-on-surface">Room {room}</div>
                      <div>{double ? "DOUBLE BOOKED" : who.length === 1 ? `BOOKED by ${who[0]}` : "FREE"}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              {(
                [
                  ["Guest A", a, scenario.roomA],
                  ["Guest B", b, scenario.roomB],
                ] as [string, Outcome, number][]
              ).map(([name, outcome, room]) => (
                <div key={name} className="rounded-sm border border-dark-outline-variant px-2.5 py-1.5">
                  <div className="text-dark-on-surface">
                    {name} · room {room}
                  </div>
                  <div className={OUTCOME[outcome].cls}>{OUTCOME[outcome].label}</div>
                  <div className="text-dark-on-surface-variant">
                    payment {outcome === "confirmed" ? "SUCCESS" : "PENDING"}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="text-dark-on-surface-variant">last reply</span>
              <span
                className={
                  http === undefined ? "text-dark-on-surface-variant" : http < 300 ? "text-status-emerald" : "text-dark-error"
                }
              >
                {http ?? "-"}
              </span>
            </div>

            {waiting && !reduced && (
              <span className="text-status-amber" aria-hidden="true">
                B is blocked, waiting…
              </span>
            )}
          </div>

          {finished && (
            <p
              role="status"
              className={`flex items-start gap-2 rounded-md border bg-dark-surface-container-lowest p-gutter-md font-mono text-mono-sm ${
                scenario.result.tone === "ok"
                  ? "border-status-emerald text-status-emerald"
                  : "border-dark-error text-dark-error"
              }`}
            >
              <Icon name={scenario.result.tone === "ok" ? "check_circle" : "error"} className="text-[18px]" />
              <span>{scenario.result.text}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest">
        <div className="flex flex-wrap items-center justify-between gap-x-gutter-md gap-y-1 border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
          <span className="font-mono text-mono-sm text-dark-on-surface">In the repo</span>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">availability-service</span>
        </div>
        <pre className="overflow-x-auto p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
          <code>{REPO_SNIPPET}</code>
        </pre>
      </div>

      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
        Simulation: no real requests are sent. The dates are illustrative. Behind the three layers sits a version
        column on the inventory rows (optimistic locking) that also answers 409 if two writers collide.
      </p>
    </div>
  );
}
