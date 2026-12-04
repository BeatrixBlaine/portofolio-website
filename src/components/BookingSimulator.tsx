"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

// Request simulator for the NawasenaHost case study.
// The call order mirrors the real services: BookingServiceImpl (create, confirm, cancel),
// PaymentServiceImpl (confirm, refund) and AvailabilityServiceImpl (lock + reserve).
// Nothing here talks to a server: it is a front-end animation driven by the data below.

type NodeId =
  | "browser"
  | "nginx"
  | "gateway"
  | "booking"
  | "master"
  | "availability"
  | "payment"
  | "mysql";

type Tone = "ok" | "warn" | "error";
type BookingState = "-" | "PENDING" | "CONFIRMED" | "CANCELLED";
type PaymentState = "-" | "PENDING" | "SUCCESS" | "REFUNDED";

interface Step {
  /** Nodes the packet travels through. One node = a local step (pulse). */
  path: NodeId[];
  text: string;
  /** Packet is a response travelling back to the client. */
  response?: boolean;
  tone?: Tone;
  booking?: BookingState;
  payment?: PaymentState;
}

interface Scenario {
  id: string;
  tab: string;
  cta: string;
  blurb: string;
  initial: { booking: BookingState; payment: PaymentState };
  steps: Step[];
}

const NODE_W = 120;
const NODE_H = 48;
const DIAGRAM_W = 840;
const DIAGRAM_H = 380;

const NODES: Record<NodeId, { x: number; y: number; label: string; sub: string; short: string }> = {
  browser: { x: 70, y: 150, label: "Browser", sub: "client", short: "browser" },
  nginx: { x: 215, y: 150, label: "nginx", sub: "load balancer", short: "nginx" },
  gateway: { x: 360, y: 150, label: "API Gateway", sub: "JWT check", short: "gateway" },
  booking: { x: 530, y: 150, label: "booking-service", sub: "orchestrates", short: "booking" },
  master: { x: 765, y: 50, label: "master data", sub: "customer/hotel/room", short: "master data" },
  availability: { x: 765, y: 150, label: "availability", sub: "locks & reserves", short: "availability" },
  payment: { x: 360, y: 320, label: "payment-service", sub: "PENDING → SUCCESS", short: "payment" },
  mysql: { x: 530, y: 320, label: "MySQL", sub: "data", short: "mysql" },
};

const EDGES: [NodeId, NodeId][] = [
  ["browser", "nginx"],
  ["nginx", "gateway"],
  ["gateway", "booking"],
  ["gateway", "payment"],
  ["booking", "master"],
  ["booking", "availability"],
  ["booking", "mysql"],
  ["availability", "mysql"],
  ["payment", "booking"],
];

const edgeKey = (a: NodeId, b: NodeId) => [a, b].sort().join("|");

const SCENARIOS: Scenario[] = [
  {
    id: "create",
    tab: "Create & pay",
    cta: "Create Booking",
    blurb: "A guest creates a booking, then pays. Two requests, one confirmed room.",
    initial: { booking: "-", payment: "-" },
    steps: [
      { path: ["browser", "nginx"], text: "POST /api/bookings" },
      { path: ["nginx", "gateway"], text: "Forwarded to the API Gateway" },
      { path: ["gateway", "booking"], text: "JWT verified, routed to booking-service through Eureka" },
      { path: ["booking", "master"], text: "Tenant guard, then customer, hotel and room checks: 200" },
      { path: ["booking", "availability"], text: "Availability read: the dates are free (nothing is locked yet)" },
      { path: ["booking", "mysql"], text: "INSERT booking, status = PENDING", booking: "PENDING" },
      { path: ["booking", "payment"], text: "Payment created, status = PENDING", payment: "PENDING" },
      {
        path: ["booking", "gateway", "nginx", "browser"],
        text: "201 Created: booking PENDING + paymentId",
        response: true,
        tone: "ok",
      },
      { path: ["browser", "nginx", "gateway", "payment"], text: "POST /payments/confirm-payment" },
      { path: ["payment", "booking"], text: "Confirm the booking first, then mark the payment paid" },
      {
        path: ["booking", "availability", "mysql"],
        text: "Reserve the nights: row lock, re-check, unique key (room, date)",
      },
      { path: ["booking", "mysql"], text: "Booking status = CONFIRMED", booking: "CONFIRMED" },
      { path: ["booking", "payment"], text: "Payment status = SUCCESS", payment: "SUCCESS" },
      {
        path: ["payment", "gateway", "nginx", "browser"],
        text: "200 OK: booking CONFIRMED, payment SUCCESS",
        response: true,
        tone: "ok",
      },
    ],
  },
  {
    id: "conflict",
    tab: "Double booking",
    cta: "Run scenario",
    blurb: "Two guests created a booking for the same room and dates. Guest A paid first.",
    initial: { booking: "PENDING", payment: "PENDING" },
    steps: [
      { path: ["availability"], text: "Guest A confirmed first and holds these nights", tone: "warn" },
      { path: ["browser", "nginx", "gateway", "payment"], text: "Guest B: POST /payments/confirm-payment" },
      { path: ["payment", "booking"], text: "Confirm the booking first, then mark the payment paid" },
      {
        path: ["booking", "availability", "mysql"],
        text: "Row lock taken, re-check inside the lock: the nights are already taken",
        tone: "error",
      },
      {
        path: ["availability", "booking"],
        text: "409 Conflict: the room was just booked by someone else",
        response: true,
        tone: "error",
      },
      {
        path: ["booking", "payment"],
        text: "Payment stays PENDING, no money is taken, booking stays PENDING",
        tone: "warn",
      },
      {
        path: ["payment", "gateway", "nginx", "browser"],
        text: "409 Conflict: the room is no longer available",
        response: true,
        tone: "error",
      },
    ],
  },
  {
    id: "cancel",
    tab: "Cancel & refund",
    cta: "Run scenario",
    blurb: "A guest cancels a confirmed booking. Nights are released and the payment is refunded.",
    initial: { booking: "CONFIRMED", payment: "SUCCESS" },
    steps: [
      { path: ["browser", "nginx", "gateway", "booking"], text: "Cancel request for a CONFIRMED booking" },
      { path: ["booking"], text: "Only PENDING or CONFIRMED bookings can be cancelled" },
      { path: ["booking", "availability"], text: "Release the reserved nights (safe to retry)" },
      { path: ["booking", "payment"], text: "Refund the payment: SUCCESS → REFUNDED", payment: "REFUNDED" },
      {
        path: ["booking", "mysql"],
        text: "Booking status = CANCELLED, audit event published",
        booking: "CANCELLED",
      },
      {
        path: ["booking", "gateway", "nginx", "browser"],
        text: "200 OK: booking CANCELLED",
        response: true,
        tone: "ok",
      },
    ],
  },
];

// Full class names are written out so Tailwind can see them.
const TONES = {
  request: {
    stroke: "stroke-electric-indigo-bright",
    fill: "fill-electric-indigo-bright",
    text: "text-dark-primary",
    node: "fill-dark-surface-container-high stroke-electric-indigo-bright",
  },
  ok: {
    stroke: "stroke-status-emerald",
    fill: "fill-status-emerald",
    text: "text-status-emerald",
    node: "fill-dark-surface-container-high stroke-status-emerald",
  },
  warn: {
    stroke: "stroke-status-amber",
    fill: "fill-status-amber",
    text: "text-status-amber",
    node: "fill-dark-surface-container-high stroke-status-amber",
  },
  error: {
    stroke: "stroke-dark-error",
    fill: "fill-dark-error",
    text: "text-dark-error",
    node: "fill-dark-surface-container-high stroke-dark-error",
  },
} as const;

const BOOKING_PILL: Record<BookingState, string> = {
  "-": "text-dark-on-surface-variant",
  PENDING: "text-status-amber",
  CONFIRMED: "text-status-emerald",
  CANCELLED: "text-dark-error",
};

const PAYMENT_PILL: Record<PaymentState, string> = {
  "-": "text-dark-on-surface-variant",
  PENDING: "text-status-amber",
  SUCCESS: "text-status-emerald",
  REFUNDED: "text-dark-primary",
};

function toneOf(step: Step): keyof typeof TONES {
  if (step.tone) return step.tone;
  return "request";
}

function stepMs(step: Step, reduced: boolean) {
  if (reduced) return 450;
  return 350 + 300 * Math.max(step.path.length - 1, 1) + (step.path.length === 1 ? 50 : 0);
}

function pathData(path: NodeId[]) {
  return path.map((id, i) => `${i === 0 ? "M" : "L"} ${NODES[id].x} ${NODES[id].y}`).join(" ");
}

function routeLabel(step: Step) {
  const first = NODES[step.path[0]].short;
  if (step.path.length === 1) return first;
  return `${first} → ${NODES[step.path[step.path.length - 1]].short}`;
}

export default function BookingSimulator() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [index, setIndex] = useState(-1);
  const [reduced, setReduced] = useState(false);
  const logRef = useRef<HTMLOListElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const current = index >= 0 ? scenario.steps[index] : undefined;
  const running = status === "running" && current !== undefined;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // advance to the next step once the current packet has arrived
  useEffect(() => {
    if (status !== "running" || index < 0) return;
    const step = scenario.steps[index];
    const timer = window.setTimeout(() => {
      if (index >= scenario.steps.length - 1) setStatus("done");
      else setIndex(index + 1);
    }, stepMs(step, reduced));
    return () => window.clearTimeout(timer);
  }, [status, index, scenario, reduced]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [index]);

  // on narrow screens the diagram scrolls sideways: keep the packet's destination in view
  useEffect(() => {
    const el = diagramRef.current;
    if (!el || !current || el.scrollWidth <= el.clientWidth) return;
    const destinationX = NODES[current.path[current.path.length - 1]].x;
    const left = (destinationX / DIAGRAM_W) * el.scrollWidth - el.clientWidth / 2;
    el.scrollTo({ left: Math.max(0, left), behavior: reduced ? "auto" : "smooth" });
  }, [current, reduced]);

  function run() {
    setIndex(0);
    setStatus("running");
  }

  function choose(id: string) {
    if (id === scenarioId) return;
    setScenarioId(id);
    setIndex(-1);
    setStatus("idle");
  }

  // state of the booking and the payment at the current step
  let booking = scenario.initial.booking;
  let payment = scenario.initial.payment;
  const touched = new Set<NodeId>();
  for (let i = 0; i <= index; i++) {
    const step = scenario.steps[i];
    if (step.booking) booking = step.booking;
    if (step.payment) payment = step.payment;
    step.path.forEach((id) => touched.add(id));
  }

  const activeEdges = new Set<string>();
  if (running && current) {
    for (let i = 0; i < current.path.length - 1; i++) {
      activeEdges.add(edgeKey(current.path[i], current.path[i + 1]));
    }
  }
  const tone = current ? TONES[toneOf(current)] : TONES.request;
  const destination = running && current ? current.path[current.path.length - 1] : null;
  const ms = current ? stepMs(current, reduced) : 0;
  const motionSeconds = `${Math.max(ms - 120, 200) / 1000}s`;

  const buttonLabel = status === "running" ? "Running…" : status === "done" ? "Replay" : scenario.cta;
  const buttonIcon = status === "running" ? "hourglass_top" : status === "done" ? "replay" : "play_arrow";

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-dark-primary">TRY IT / REQUEST SIMULATOR</span>
        <h2 className="font-headline text-headline-md text-dark-on-surface">
          What happens when a guest books a room?
        </h2>
        <p className="max-w-3xl text-pretty font-body text-body-md text-dark-on-surface-variant">
          Press the button and follow one request through the services. The order of calls follows the booking,
          payment and availability services in the repository.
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

        <button
          type="button"
          onClick={run}
          disabled={status === "running"}
          className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon name={buttonIcon} className="text-[18px]" />
          <span>{buttonLabel}</span>
        </button>
      </div>

      <p className="font-body text-body-sm text-dark-on-surface-variant">{scenario.blurb}</p>

      <div className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        <div className="flex flex-col gap-gutter-md xl:col-span-8">
          <div
            ref={diagramRef}
            className="overflow-x-auto rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest"
          >
            <svg
              viewBox={`0 0 ${DIAGRAM_W} ${DIAGRAM_H}`}
              className="h-auto w-full min-w-[720px]"
              role="img"
              aria-label="Architecture diagram: browser, nginx, API gateway, booking, payment, availability, master data and MySQL services. The highlighted line shows the request currently in flight."
            >
              {EDGES.map(([a, b]) => {
                const active = activeEdges.has(edgeKey(a, b));
                return (
                  <line
                    key={edgeKey(a, b)}
                    x1={NODES[a].x}
                    y1={NODES[a].y}
                    x2={NODES[b].x}
                    y2={NODES[b].y}
                    strokeWidth={active ? 2 : 1.5}
                    strokeDasharray={active ? "6 6" : undefined}
                    className={active ? tone.stroke : "stroke-dark-outline"}
                  >
                    {active && !reduced && (
                      <animate attributeName="stroke-dashoffset" from="12" to="0" dur="0.6s" repeatCount="indefinite" />
                    )}
                  </line>
                );
              })}

              {(Object.keys(NODES) as NodeId[]).map((id) => {
                const n = NODES[id];
                const isDestination = destination === id;
                const style = isDestination
                  ? tone.node
                  : touched.has(id)
                    ? "fill-dark-surface-container stroke-dark-outline"
                    : "fill-dark-surface-container-low stroke-dark-outline-variant";
                return (
                  <g key={id} transform={`translate(${n.x - NODE_W / 2} ${n.y - NODE_H / 2})`}>
                    <rect width={NODE_W} height={NODE_H} rx={8} strokeWidth={isDestination ? 2 : 1} className={style} />
                    <text
                      x={NODE_W / 2}
                      y={21}
                      textAnchor="middle"
                      className="fill-dark-on-surface font-mono text-[11px]"
                    >
                      {n.label}
                    </text>
                    <text
                      x={NODE_W / 2}
                      y={36}
                      textAnchor="middle"
                      className="fill-dark-on-surface-variant font-mono text-[9px]"
                    >
                      {n.sub}
                    </text>
                  </g>
                );
              })}

              {/* the packet: restarts for every step because of the key */}
              {running && current && !reduced && current.path.length > 1 && (
                <g key={`${scenario.id}-${index}`}>
                  <circle r={11} className={`${tone.fill} opacity-25`}>
                    <animateMotion dur={motionSeconds} path={pathData(current.path)} fill="freeze" />
                  </circle>
                  <circle r={5} className={tone.fill}>
                    <animateMotion dur={motionSeconds} path={pathData(current.path)} fill="freeze" />
                  </circle>
                </g>
              )}

              {/* local step: a ring that expands from the node */}
              {running && current && !reduced && current.path.length === 1 && (
                <circle
                  key={`${scenario.id}-${index}-pulse`}
                  cx={NODES[current.path[0]].x}
                  cy={NODES[current.path[0]].y}
                  fill="none"
                  strokeWidth={2}
                  className={tone.stroke}
                >
                  <animate attributeName="r" from="10" to="46" dur={motionSeconds} fill="freeze" />
                  <animate attributeName="opacity" from="0.8" to="0" dur={motionSeconds} fill="freeze" />
                </circle>
              )}
            </svg>
          </div>

          <p className="font-mono text-mono-sm text-dark-on-surface-variant lg:hidden">
            Swipe the diagram sideways, it follows the request.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm">
            <span className="text-dark-on-surface-variant">Database state:</span>
            <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container px-2.5 py-1">
              <span className="text-dark-on-surface-variant">booking </span>
              <span className={BOOKING_PILL[booking]}>{booking}</span>
            </span>
            <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container px-2.5 py-1">
              <span className="text-dark-on-surface-variant">payment </span>
              <span className={PAYMENT_PILL[payment]}>{payment}</span>
            </span>
          </div>
        </div>

        <div className="flex min-h-[260px] flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest xl:col-span-4">
          <div className="flex items-center justify-between border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">Request log</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              {Math.max(index + 1, 0)} / {scenario.steps.length}
            </span>
          </div>

          {index < 0 ? (
            <p className="p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
              Waiting for a request. Press &ldquo;{scenario.cta}&rdquo;.
            </p>
          ) : (
            <ol
              ref={logRef}
              role="log"
              aria-live="polite"
              className="flex max-h-[360px] flex-col gap-1 overflow-y-auto p-gutter-sm"
            >
              {scenario.steps.slice(0, index + 1).map((step, i) => {
                const t = TONES[toneOf(step)];
                const latest = i === index;
                return (
                  <li
                    key={i}
                    className={`flex gap-2 rounded-sm px-2 py-1.5 font-mono text-mono-sm ${
                      latest ? "bg-dark-surface-container" : ""
                    }`}
                  >
                    <span className="tabular-nums text-dark-on-surface-variant">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 text-dark-on-surface">
                      <span className={t.text}>{routeLabel(step)}</span>
                      <br />
                      <span className="text-dark-on-surface-variant">{step.text}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
        Simulation: no real requests are sent. Checks that run before the booking is saved are reads; the room is
        only locked when the payment is confirmed.
      </p>
    </div>
  );
}
