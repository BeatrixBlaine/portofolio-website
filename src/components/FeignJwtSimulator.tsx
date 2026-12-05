"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

// Service-to-service auth simulator for the NawasenaHost case study.
// It follows the real setup: spring.cloud.openfeign.oauth2 is enabled in each service, the service has its own
// OAuth2 client registration (Client Credentials), auth-service issues an RS256 JWT, and every resource server
// accepts RS256 service tokens (JWKS) next to HS256 user tokens. The scopes below come from the services' config.
// Nothing here talks to a server: it is a front-end animation driven by the data below.

type NodeId = "caller" | "interceptor" | "cache" | "auth" | "eureka" | "target";

type Tone = "ok" | "warn" | "error";
type CacheState = "EMPTY" | "CACHED";
type Verdict = "granted" | "denied";

interface Step {
  /** Nodes the packet travels through. One node = a local step (pulse). */
  path: NodeId[];
  text: string;
  /** Packet is a response travelling back. */
  response?: boolean;
  tone?: Tone;
  /** Token cache after this step. */
  cache?: CacheState;
  /** The token exists from this step on (shown in the inspector). */
  issued?: boolean;
  /** Result of the scope check (shown in the inspector). */
  verdict?: Verdict;
  /** HTTP status the caller sees after this step. */
  http?: number;
}

interface Party {
  label: string;
  sub: string;
  short: string;
}

interface Scenario {
  id: string;
  tab: string;
  cta: string;
  blurb: string;
  caller: Party;
  target: Party;
  registrationId: string;
  clientId: string;
  secretEnv: string;
  scopes: string[];
  /** Scope the called endpoint asks for. */
  required: string;
  initial: { cache: CacheState; issued: boolean };
  steps: Step[];
}

const NODE_W = 150;
const NODE_H = 48;
const DIAGRAM_W = 840;
const DIAGRAM_H = 400;

// caller and target come from the scenario
const FIXED: Record<Exclude<NodeId, "caller" | "target">, { x: number; y: number } & Party> = {
  interceptor: { x: 300, y: 200, label: "Feign OAuth2", sub: "request interceptor", short: "interceptor" },
  cache: { x: 300, y: 340, label: "token cache", sub: "per registration", short: "token cache" },
  auth: { x: 520, y: 60, label: "auth-service", sub: "/oauth2/token · jwks", short: "auth-service" },
  eureka: { x: 520, y: 340, label: "Eureka", sub: "service registry", short: "eureka" },
};

const POSITIONS: Record<NodeId, { x: number; y: number }> = {
  caller: { x: 100, y: 200 },
  interceptor: FIXED.interceptor,
  cache: FIXED.cache,
  auth: FIXED.auth,
  eureka: FIXED.eureka,
  target: { x: 740, y: 200 },
};

const EDGES: [NodeId, NodeId][] = [
  ["caller", "interceptor"],
  ["interceptor", "cache"],
  ["interceptor", "auth"],
  ["interceptor", "eureka"],
  ["interceptor", "target"],
  ["target", "auth"],
];

const edgeKey = (a: NodeId, b: NodeId) => [a, b].sort().join("|");

const BOOKING_SCOPES = [
  "hotel.read",
  "room.read",
  "payment.create",
  "payment.read",
  "availability.read",
  "availability.create",
  "customer.read",
  "audit.write",
];

const SCENARIOS: Scenario[] = [
  {
    id: "cold",
    tab: "First call (no token yet)",
    cta: "Make the call",
    blurb:
      "booking-service needs the room details and has no token yet. Watch it get one, then use it.",
    caller: { label: "booking-service", sub: "RoomClient", short: "booking" },
    target: { label: "room-service", sub: "resource server", short: "room-service" },
    registrationId: "booking-client",
    clientId: "booking-service",
    secretEnv: "SERVICE_CLIENT_SECRET",
    scopes: BOOKING_SCOPES,
    required: "room.read",
    initial: { cache: "EMPTY", issued: false },
    steps: [
      {
        path: ["caller"],
        text: "roomClient.getRoom(12): the Feign proxy builds GET /api/rooms/single-room/12",
      },
      {
        path: ["caller", "interceptor"],
        text: "Feign runs its request interceptors. The OAuth2 one needs a token for booking-client",
      },
      {
        path: ["interceptor", "cache"],
        text: "Token cache lookup: nothing stored yet",
        tone: "warn",
      },
      {
        path: ["interceptor", "auth"],
        text: "POST /oauth2/token with grant_type=client_credentials, the client id and secret (HTTP Basic) and the registered scopes",
      },
      {
        path: ["auth"],
        text: "Client secret checked, scopes checked against what this client may ask for, JWT signed with RS256",
      },
      {
        path: ["auth", "interceptor"],
        text: "200 OK: access_token + expires_in. No user is involved, this is the service's own identity",
        response: true,
        tone: "ok",
        issued: true,
      },
      {
        path: ["interceptor", "cache"],
        text: "Token stored until it expires, so the next call skips the token request",
        tone: "ok",
        cache: "CACHED",
      },
      {
        path: ["interceptor", "eureka"],
        text: "Load balancer resolves room-service to a running instance",
      },
      {
        path: ["interceptor", "target"],
        text: "GET /api/rooms/single-room/12 with Authorization: Bearer <JWT>",
      },
      {
        path: ["target"],
        text: "Resource server reads the JWT header: alg = RS256, so it uses the JWKS decoder (user tokens are HS256)",
      },
      {
        path: ["target", "auth"],
        text: "GET /oauth2/jwks: fetch auth-service's public keys (the decoder caches them)",
      },
      {
        path: ["auth", "target"],
        text: "Public keys returned",
        response: true,
      },
      {
        path: ["target"],
        text: "Signature and expiry verified. scope room.read becomes authority SCOPE_room.read: the rule allows it",
        tone: "ok",
        verdict: "granted",
      },
      {
        path: ["target", "interceptor", "caller"],
        text: "200 OK: RoomResponse",
        response: true,
        tone: "ok",
        http: 200,
      },
    ],
  },
  {
    id: "warm",
    tab: "Second call (cached token)",
    cta: "Make the call",
    blurb: "The token is already cached, so booking-service goes straight to availability-service.",
    caller: { label: "booking-service", sub: "AvailabilityClient", short: "booking" },
    target: { label: "availability-service", sub: "resource server", short: "availability" },
    registrationId: "booking-client",
    clientId: "booking-service",
    secretEnv: "SERVICE_CLIENT_SECRET",
    scopes: BOOKING_SCOPES,
    required: "availability.read",
    initial: { cache: "CACHED", issued: true },
    steps: [
      {
        path: ["caller"],
        text: "checkAvailability(room, dates): the proxy builds GET /api/availabilities/check",
      },
      {
        path: ["caller", "interceptor"],
        text: "The OAuth2 interceptor asks for a token for booking-client",
      },
      {
        path: ["interceptor", "cache"],
        text: "Cache hit: a valid token is reused, auth-service is not called",
        tone: "ok",
      },
      {
        path: ["interceptor", "eureka"],
        text: "Load balancer resolves availability-service to a running instance",
      },
      {
        path: ["interceptor", "target"],
        text: "GET /api/availabilities/check with Authorization: Bearer <JWT>",
      },
      {
        path: ["target"],
        text: "alg = RS256: verified with the public keys it already has. Nothing to fetch",
      },
      {
        path: ["target"],
        text: "scope availability.read becomes SCOPE_availability.read: the rule allows it",
        tone: "ok",
        verdict: "granted",
      },
      {
        path: ["target", "interceptor", "caller"],
        text: "200 OK: true",
        response: true,
        tone: "ok",
        http: 200,
      },
    ],
  },
  {
    id: "scope",
    tab: "Missing scope (what-if)",
    cta: "Run what-if",
    blurb:
      "What-if, not a real call: availability-service only holds room.read and audit.write. What if it asked hotel-service for a hotel?",
    caller: { label: "availability-service", sub: "hypothetical client", short: "availability" },
    target: { label: "hotel-service", sub: "resource server", short: "hotel-service" },
    registrationId: "availability-client",
    clientId: "availability-service",
    secretEnv: "AVAILABILITY_CLIENT_SECRET",
    scopes: ["room.read", "audit.write"],
    required: "hotel.read",
    initial: { cache: "CACHED", issued: true },
    steps: [
      {
        path: ["caller"],
        text: "A hotelClient.getHotel(1) call is made (hypothetical: this service has no such client)",
      },
      {
        path: ["caller", "interceptor"],
        text: "The OAuth2 interceptor asks for a token for availability-client",
      },
      {
        path: ["interceptor", "cache"],
        text: "Cache hit: the token only carries room.read and audit.write",
        tone: "warn",
      },
      {
        path: ["interceptor", "eureka"],
        text: "Load balancer resolves hotel-service to a running instance",
      },
      {
        path: ["interceptor", "target"],
        text: "GET /api/hotels/1 with Authorization: Bearer <JWT>",
      },
      {
        path: ["target"],
        text: "Signature and expiry verified: the token is genuine, so this is not a 401",
        tone: "ok",
      },
      {
        path: ["target"],
        text: "GET /api/hotels/{hotelId} needs SCOPE_hotel.read (or a user role). The token has neither",
        tone: "error",
        verdict: "denied",
      },
      {
        path: ["target", "interceptor", "caller"],
        text: "403 Forbidden: a valid token, but this service is not allowed to do that",
        response: true,
        tone: "error",
        http: 403,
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

function toneOf(step: Step): keyof typeof TONES {
  return step.tone ?? "request";
}

function stepMs(step: Step, reduced: boolean) {
  if (reduced) return 450;
  return 350 + 300 * Math.max(step.path.length - 1, 1) + (step.path.length === 1 ? 50 : 0);
}

function pathData(path: NodeId[]) {
  return path
    .map((id, i) => `${i === 0 ? "M" : "L"} ${POSITIONS[id].x} ${POSITIONS[id].y}`)
    .join(" ");
}

function partyOf(id: NodeId, scenario: Scenario): Party {
  if (id === "caller") return scenario.caller;
  if (id === "target") return scenario.target;
  return FIXED[id];
}

function routeLabel(step: Step, scenario: Scenario) {
  const first = partyOf(step.path[0], scenario).short;
  if (step.path.length === 1) return first;
  return `${first} → ${partyOf(step.path[step.path.length - 1], scenario).short}`;
}

function configText(s: Scenario) {
  return [
    "spring:",
    "  security.oauth2.client:",
    `    registration.${s.registrationId}:`,
    `      client-id: ${s.clientId}`,
    `      client-secret: \${${s.secretEnv}}`,
    "      authorization-grant-type: client_credentials",
    "      client-authentication-method: client_secret_basic",
    "      scope:",
    ...s.scopes.map((scope) => `        - ${scope}`),
    "    provider.auth-service.token-uri: http://localhost:8087/oauth2/token",
    "  cloud.openfeign.oauth2:",
    "    enabled: true",
    `    client-registration-id: ${s.registrationId}`,
  ].join("\n");
}

export default function FeignJwtSimulator() {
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
    const destinationX = POSITIONS[current.path[current.path.length - 1]].x;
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

  // state at the current step
  let cache = scenario.initial.cache;
  let issued = scenario.initial.issued;
  let verdict: Verdict | undefined;
  let http: number | undefined;
  const touched = new Set<NodeId>();
  for (let i = 0; i <= index; i++) {
    const step = scenario.steps[i];
    if (step.cache) cache = step.cache;
    if (step.issued) issued = true;
    if (step.verdict) verdict = step.verdict;
    if (step.http) http = step.http;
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

  const nodeIds: NodeId[] = ["caller", "interceptor", "cache", "auth", "eureka", "target"];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-dark-primary">TRY IT / SERVICE-TO-SERVICE AUTH</span>
        <h2 className="font-headline text-headline-md text-dark-on-surface">
          How does one service call another with a JWT?
        </h2>
        <p className="max-w-3xl text-pretty font-body text-body-md text-dark-on-surface-variant">
          Most services do not forward the guest&apos;s login (hotel-service is the one exception, for audit events).
          Each service has its own identity: it asks auth-service for a token with OAuth2 Client Credentials, and
          Spring Cloud OpenFeign attaches it to every call. Follow one Feign call from start to finish.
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
              aria-label={`Diagram: ${scenario.caller.label} calls ${scenario.target.label} through a Feign OAuth2 interceptor, a token cache, auth-service and Eureka. The highlighted line shows the request currently in flight.`}
            >
              {EDGES.map(([a, b]) => {
                const active = activeEdges.has(edgeKey(a, b));
                return (
                  <line
                    key={edgeKey(a, b)}
                    x1={POSITIONS[a].x}
                    y1={POSITIONS[a].y}
                    x2={POSITIONS[b].x}
                    y2={POSITIONS[b].y}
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

              {nodeIds.map((id) => {
                const pos = POSITIONS[id];
                const party = partyOf(id, scenario);
                const isDestination = destination === id;
                const style = isDestination
                  ? tone.node
                  : touched.has(id)
                    ? "fill-dark-surface-container stroke-dark-outline"
                    : "fill-dark-surface-container-low stroke-dark-outline-variant";
                return (
                  <g key={id} transform={`translate(${pos.x - NODE_W / 2} ${pos.y - NODE_H / 2})`}>
                    <rect width={NODE_W} height={NODE_H} rx={8} strokeWidth={isDestination ? 2 : 1} className={style} />
                    <text
                      x={NODE_W / 2}
                      y={21}
                      textAnchor="middle"
                      className="fill-dark-on-surface font-mono text-[11px]"
                    >
                      {party.label}
                    </text>
                    <text
                      x={NODE_W / 2}
                      y={36}
                      textAnchor="middle"
                      className="fill-dark-on-surface-variant font-mono text-[9px]"
                    >
                      {party.sub}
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
                  cx={POSITIONS[current.path[0]].x}
                  cy={POSITIONS[current.path[0]].y}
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
            <span className="text-dark-on-surface-variant">State:</span>
            <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container px-2.5 py-1">
              <span className="text-dark-on-surface-variant">token cache </span>
              <span className={cache === "CACHED" ? "text-status-emerald" : "text-status-amber"}>{cache}</span>
            </span>
            <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container px-2.5 py-1">
              <span className="text-dark-on-surface-variant">response </span>
              <span
                className={
                  http === undefined
                    ? "text-dark-on-surface-variant"
                    : http < 300
                      ? "text-status-emerald"
                      : "text-dark-error"
                }
              >
                {http ?? "-"}
              </span>
            </span>
          </div>
        </div>

        <div className="flex min-h-[260px] flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest xl:col-span-4">
          <div className="flex items-center justify-between border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">Call log</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              {Math.max(index + 1, 0)} / {scenario.steps.length}
            </span>
          </div>

          {index < 0 ? (
            <p className="p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
              Waiting for a call. Press &ldquo;{scenario.cta}&rdquo;.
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
                      <span className={t.text}>{routeLabel(step, scenario)}</span>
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

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
        <div className="flex flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest">
          <div className="flex items-center justify-between border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">Access token (decoded)</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">illustrative values</span>
          </div>
          {issued ? (
            <div className="flex flex-col gap-1 p-gutter-md font-mono text-mono-sm text-dark-on-surface">
              <span className="text-dark-on-surface-variant">header</span>
              <span>{`{ "alg": "RS256" }`}</span>
              <span className="mt-2 text-dark-on-surface-variant">payload</span>
              <span>{`"sub": "${scenario.clientId}"`}</span>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>&quot;scope&quot;:</span>
                {scenario.scopes.map((scope) => {
                  const match = verdict !== undefined && scope === scenario.required;
                  return (
                    <span
                      key={scope}
                      className={`rounded-sm border px-1.5 py-0.5 ${
                        match
                          ? "border-status-emerald text-status-emerald"
                          : "border-dark-outline-variant text-dark-on-surface-variant"
                      }`}
                    >
                      {scope}
                    </span>
                  );
                })}
              </span>
              <span>{`"iat": <issued at>, "exp": <expires>`}</span>
              {verdict !== undefined && (
                <span
                  className={`mt-2 flex items-start gap-2 ${
                    verdict === "granted" ? "text-status-emerald" : "text-dark-error"
                  }`}
                >
                  <Icon name={verdict === "granted" ? "check_circle" : "block"} className="text-[16px]" />
                  <span>
                    {verdict === "granted"
                      ? `endpoint needs SCOPE_${scenario.required}: present`
                      : `endpoint needs SCOPE_${scenario.required}: missing`}
                  </span>
                </span>
              )}
            </div>
          ) : (
            <p className="p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
              No token yet. It appears once auth-service issues one.
            </p>
          )}
        </div>

        <div className="flex flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest">
          <div className="flex flex-wrap items-center justify-between gap-x-gutter-md gap-y-1 border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">In the repo</span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">{scenario.clientId} / application.yaml</span>
          </div>
          <pre className="overflow-x-auto p-gutter-md font-mono text-mono-sm text-dark-on-surface-variant">
            <code>{configText(scenario)}</code>
          </pre>
        </div>
      </div>

      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
        Simulation: no real requests are sent. 401 means the token is missing or invalid, 403 means the token is genuine
        but lacks the scope. The config is condensed and the secret is read from an environment variable.
      </p>
    </div>
  );
}
