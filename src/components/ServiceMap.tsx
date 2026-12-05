"use client";

import { useEffect, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import Icon from "./Icon";
import { AUDIT_SOURCES, FEIGN_CALLS, ROUTED, SERVICES } from "@/data/architecture";
import type { ServiceId } from "@/data/architecture";

// Interactive service map for the NawasenaHost case study.
// All facts (ports, databases, scopes, who calls whom) live in src/data/architecture.ts and were read from the repo.
// Hover, focus or tap a service to light up its connections; press it to pin the selection.

type EdgeKind = "edge" | "route" | "feign" | "audit";

interface MapEdge {
  id: string;
  kind: EdgeKind;
  a: ServiceId;
  b: ServiceId;
  /** Calls go both ways (Feign pairs such as booking and payment). */
  both?: boolean;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const W = 900;
const H = 470;
const NODE_W = 112;
const NODE_H = 52;
const ROW_Y = 262;
const BOTTOM = ROW_Y + NODE_H / 2;

// services on one row, ordered so that the Feign arcs stay short
const ORDER: ServiceId[] = ["hotel", "room", "availability", "booking", "payment", "customer", "auth"];

const POS: Record<ServiceId, Box> = {
  nginx: { x: 450, y: 36, w: NODE_W, h: NODE_H },
  admin: { x: 150, y: 126, w: NODE_W, h: NODE_H },
  gateway: { x: 450, y: 126, w: NODE_W, h: NODE_H },
  eureka: { x: 450, y: 441, w: 820, h: 34 },
  hotel: { x: 70, y: ROW_Y, w: NODE_W, h: NODE_H },
  room: { x: 197, y: ROW_Y, w: NODE_W, h: NODE_H },
  availability: { x: 324, y: ROW_Y, w: NODE_W, h: NODE_H },
  booking: { x: 451, y: ROW_Y, w: NODE_W, h: NODE_H },
  payment: { x: 578, y: ROW_Y, w: NODE_W, h: NODE_H },
  customer: { x: 705, y: ROW_Y, w: NODE_W, h: NODE_H },
  auth: { x: 832, y: ROW_Y, w: NODE_W, h: NODE_H },
};

const NODE_IDS = Object.keys(POS) as ServiceId[];

function buildEdges(): MapEdge[] {
  const edges: MapEdge[] = [
    { id: "edge:nginx>gateway", kind: "edge", a: "nginx", b: "gateway" },
    { id: "edge:nginx>admin", kind: "edge", a: "nginx", b: "admin" },
    { id: "edge:admin>gateway", kind: "edge", a: "admin", b: "gateway" },
  ];
  for (const id of ROUTED) edges.push({ id: `route:gateway>${id}`, kind: "route", a: "gateway", b: id });

  const feign = new Map<string, MapEdge>();
  for (const call of FEIGN_CALLS) {
    const key = [call.from, call.to].sort().join("|");
    const existing = feign.get(key);
    if (existing) existing.both = true;
    else feign.set(key, { id: `feign:${call.from}>${call.to}`, kind: "feign", a: call.from, b: call.to });
  }
  edges.push(...feign.values());

  for (const id of AUDIT_SOURCES) edges.push({ id: `audit:${id}>auth`, kind: "audit", a: id, b: "auth" });
  return edges;
}

const EDGES = buildEdges();

// spread the Feign arcs along the bottom of a node so the arrowheads do not stack
const FEIGN_OFFSET = new Map<string, number>();
for (const id of ORDER) {
  const incident = EDGES.filter((e) => e.kind === "feign" && (e.a === id || e.b === id)).sort(
    (p, q) => ORDER.indexOf(p.a === id ? p.b : p.a) - ORDER.indexOf(q.a === id ? q.b : q.a),
  );
  incident.forEach((e, k) => FEIGN_OFFSET.set(`${e.id}|${id}`, (k - (incident.length - 1) / 2) * 16));
}

function edgePoint(from: Box, to: Box, gap = 3) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const sx = dx === 0 ? Infinity : (from.w / 2 + gap) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (from.h / 2 + gap) / Math.abs(dy);
  const s = Math.min(sx, sy);
  return { x: from.x + dx * s, y: from.y + dy * s };
}

const ARC_DEPTH: Record<number, number> = { 1: 26, 2: 46, 3: 66 };

function edgePath(e: MapEdge): string {
  const A = POS[e.a];
  const B = POS[e.b];
  if (e.kind === "feign") {
    const xa = A.x + (FEIGN_OFFSET.get(`${e.id}|${e.a}`) ?? 0);
    const xb = B.x + (FEIGN_OFFSET.get(`${e.id}|${e.b}`) ?? 0);
    const slots = Math.abs(ORDER.indexOf(e.a) - ORDER.indexOf(e.b));
    const depth = ARC_DEPTH[slots] ?? 66;
    const y = BOTTOM + 3;
    return `M ${xa} ${y} Q ${(xa + xb) / 2} ${y + 2 * depth} ${xb} ${y}`;
  }
  if (e.kind === "audit") {
    return `M ${A.x + 44} ${BOTTOM + 3} V 384 H ${B.x + 44} V ${BOTTOM + 6}`;
  }
  const p = edgePoint(A, B);
  const q = edgePoint(B, A);
  return `M ${p.x} ${p.y} L ${q.x} ${q.y}`;
}

const KIND_STYLE: Record<EdgeKind, { stroke: string; marker: string }> = {
  edge: { stroke: "stroke-electric-indigo-bright", marker: "svcmap-edge" },
  route: { stroke: "stroke-electric-indigo-bright", marker: "svcmap-edge" },
  feign: { stroke: "stroke-status-emerald", marker: "svcmap-feign" },
  audit: { stroke: "stroke-status-amber", marker: "svcmap-audit" },
};

const MARKERS: { id: string; cls: string }[] = [
  { id: "svcmap-muted", cls: "fill-dark-outline" },
  { id: "svcmap-edge", cls: "fill-electric-indigo-bright" },
  { id: "svcmap-feign", cls: "fill-status-emerald" },
  { id: "svcmap-audit", cls: "fill-status-amber" },
];

function neighboursOf(id: ServiceId, visible: MapEdge[]): Set<ServiceId> {
  const set = new Set<ServiceId>();
  for (const e of visible) {
    if (e.a === id) set.add(e.b);
    if (e.b === id) set.add(e.a);
  }
  // everything behind the gateway registers with Eureka
  if (id === "eureka") {
    ROUTED.forEach((s) => set.add(s));
    set.add("gateway");
  }
  return set;
}

interface Props {
  variant?: "compact" | "full";
}

export default function ServiceMap({ variant = "full" }: Props) {
  const full = variant === "full";
  const [hovered, setHovered] = useState<ServiceId | null>(null);
  const [pinned, setPinned] = useState<ServiceId | null>(null);
  const [showFeign, setShowFeign] = useState(true);
  const [showAudit, setShowAudit] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const active = hovered ?? pinned;
  const visible = EDGES.filter((e) => (e.kind === "feign" ? showFeign : e.kind === "audit" ? showAudit : true));
  const near = active ? neighboursOf(active, visible) : new Set<ServiceId>();
  const info = active ? SERVICES[active] : null;

  function toggle(id: ServiceId) {
    if (pinned === id) {
      setPinned(null);
      setHovered(null);
    } else {
      setPinned(id);
    }
  }

  function onNodeKey(e: KeyboardEvent<SVGGElement>, id: ServiceId) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(id);
    }
  }

  const calls = info ? FEIGN_CALLS.filter((c) => c.from === info.id) : [];
  const calledBy = info ? FEIGN_CALLS.filter((c) => c.to === info.id) : [];

  const diagram = (
    <div
      className="overflow-x-auto rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setPinned(null);
          setHovered(null);
        }
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`h-auto w-full ${full ? "min-w-[720px]" : "min-w-[640px] xl:min-w-0"}`}
        role="group"
        aria-label="NawasenaHost service map. Each service is a button: hover, focus or press it to highlight its connections."
        onClick={() => setPinned(null)}
      >
        <defs>
          {MARKERS.map((m) => (
            <marker
              key={m.id}
              id={m.id}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L10 5 L0 10 z" className={m.cls} />
            </marker>
          ))}
        </defs>

        {visible.map((e) => {
          const involved = active !== null && (e.a === active || e.b === active);
          const style = KIND_STYLE[e.kind];
          const marker = `url(#${involved ? style.marker : "svcmap-muted"})`;
          return (
            <path
              key={e.id}
              d={edgePath(e)}
              fill="none"
              strokeWidth={involved ? 2 : 1.25}
              strokeDasharray={involved ? "6 6" : e.kind === "audit" ? "3 5" : undefined}
              markerEnd={marker}
              markerStart={e.both ? marker : undefined}
              className={`${involved ? style.stroke : "stroke-dark-outline"} ${
                active !== null && !involved ? "opacity-20" : ""
              }`}
            >
              {involved && !reduced && (
                <animate attributeName="stroke-dashoffset" from="12" to="0" dur="0.6s" repeatCount="indefinite" />
              )}
            </path>
          );
        })}

        {NODE_IDS.map((id) => {
          const b = POS[id];
          const s = SERVICES[id];
          const isActive = active === id;
          const isNear = near.has(id);
          const dim = active !== null && !isActive && !isNear;
          const style = isActive
            ? "fill-dark-surface-container-high stroke-electric-indigo-bright"
            : isNear
              ? "fill-dark-surface-container stroke-electric-indigo"
              : "fill-dark-surface-container-low stroke-dark-outline-variant";
          const isBar = id === "eureka";
          return (
            <g
              key={id}
              transform={`translate(${b.x - b.w / 2} ${b.y - b.h / 2})`}
              role="button"
              tabIndex={0}
              aria-pressed={pinned === id}
              aria-label={`${s.name}, port ${s.port}. Press to pin and show its connections.`}
              className={`cursor-pointer focus:outline-none focus-visible:outline-none ${dim ? "opacity-40" : ""}`}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(id)}
              onBlur={() => setHovered(null)}
              onClick={(e) => {
                e.stopPropagation();
                toggle(id);
              }}
              onKeyDown={(e) => onNodeKey(e, id)}
            >
              <rect width={b.w} height={b.h} rx={8} strokeWidth={isActive ? 2 : 1} className={style} />
              {isBar ? (
                <text
                  x={b.w / 2}
                  y={b.h / 2 + 4}
                  textAnchor="middle"
                  className={`fill-dark-on-surface font-mono ${full ? "text-[11px]" : "text-[13px]"}`}
                >
                  eureka :8761 · service registry · every service registers here
                </text>
              ) : (
                <>
                  <text
                    x={b.w / 2}
                    y={22}
                    textAnchor="middle"
                    className={`fill-dark-on-surface font-mono ${full ? "text-[12px]" : "text-[14px]"}`}
                  >
                    {s.short}
                  </text>
                  <text
                    x={b.w / 2}
                    y={38}
                    textAnchor="middle"
                    className={`fill-dark-on-surface-variant font-mono ${full ? "text-[10px]" : "text-[12px]"}`}
                  >
                    :{s.port}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );

  const caption = info ? (
    <p className="font-mono text-mono-sm text-dark-on-surface" aria-live="polite">
      <span className="text-dark-primary">{info.name}</span>
      <span className="text-dark-on-surface-variant">
        {" "}
        · :{info.port}
        {info.db ? " · own MySQL" : ""}
        {calls.length > 0 ? ` · calls ${calls.map((c) => SERVICES[c.to].short).join(", ")}` : ""}
      </span>
    </p>
  ) : (
    <p className="font-mono text-mono-sm text-dark-on-surface-variant" aria-live="polite">
      Hover or tap a service. Green lines are Feign calls between services.
    </p>
  );

  if (!full) {
    return (
      <div className="flex flex-col gap-gutter-sm">
        {diagram}
        <p className="font-mono text-mono-sm text-dark-on-surface-variant xl:hidden">Swipe the map sideways.</p>
        {caption}
      </div>
    );
  }

  return (
    <div id="architecture" className="flex scroll-mt-24 flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-dark-primary">TRY IT / MICROSERVICES TOPOLOGY</span>
        <h2 className="font-headline text-headline-md text-dark-on-surface">Who talks to whom?</h2>
        <p className="max-w-3xl text-pretty font-body text-body-md text-dark-on-surface-variant">
          Eleven pieces, each with a clear job. Hover or tap a service to light up its connections, and press it to
          keep the selection. Everything here is taken from the repository: ports, databases, scopes and the Feign
          calls.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        <div className="flex flex-col gap-gutter-md xl:col-span-8">
          {diagram}

          <p className="font-mono text-mono-sm text-dark-on-surface-variant lg:hidden">Swipe the map sideways.</p>

          <div className="flex flex-wrap items-center gap-gutter-sm font-mono text-mono-sm">
            <span className="inline-flex items-center gap-2 rounded-sm border border-dark-outline-variant bg-dark-surface-container px-2.5 py-1 text-dark-on-surface-variant">
              <span className="h-0.5 w-4 bg-electric-indigo-bright" aria-hidden="true" />
              gateway route
            </span>
            <button
              type="button"
              aria-pressed={showFeign}
              onClick={() => setShowFeign(!showFeign)}
              className={`inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright ${
                showFeign
                  ? "border-status-emerald bg-dark-surface-container text-dark-on-surface"
                  : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant"
              }`}
            >
              <span className="h-0.5 w-4 bg-status-emerald" aria-hidden="true" />
              Feign calls
            </button>
            <button
              type="button"
              aria-pressed={showAudit}
              onClick={() => setShowAudit(!showAudit)}
              className={`inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright ${
                showAudit
                  ? "border-status-amber bg-dark-surface-container text-dark-on-surface"
                  : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant"
              }`}
            >
              <span className="h-0.5 w-4 bg-status-amber" aria-hidden="true" />
              Audit events
            </button>
          </div>
        </div>

        <div className="flex min-h-[260px] flex-col overflow-hidden rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest xl:col-span-4">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-dark-outline-variant bg-dark-surface-container-low px-gutter-md py-2.5">
            <span className="font-mono text-mono-sm text-dark-on-surface">{info ? info.name : "Service details"}</span>
            {info && (
              <span className="font-mono text-mono-sm text-dark-primary">
                :{info.port}
              </span>
            )}
          </div>

          {info ? (
            <div className="flex flex-col gap-gutter-sm p-gutter-md" aria-live="polite">
              <p className="text-pretty font-body text-body-sm text-dark-on-surface-variant">{info.role}</p>

              {info.db && (
                <Row label="Database">
                  <span className="font-mono text-mono-sm text-dark-on-surface">{info.db}</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant"> (own MySQL)</span>
                </Row>
              )}

              {info.route && (
                <Row label="Gateway route">
                  <span className="font-mono text-mono-sm text-dark-on-surface">{info.route}</span>
                </Row>
              )}

              {calls.length > 0 && (
                <Row label="Calls">
                  <ul className="flex flex-col gap-1">
                    {calls.map((c) => (
                      <li key={c.to} className="font-mono text-mono-sm text-dark-on-surface-variant">
                        <ServiceLink id={c.to} onPick={setPinned} /> {c.what}
                      </li>
                    ))}
                  </ul>
                </Row>
              )}

              {calledBy.length > 0 && (
                <Row label="Called by">
                  <ul className="flex flex-col gap-1">
                    {calledBy.map((c) => (
                      <li key={c.from} className="font-mono text-mono-sm text-dark-on-surface-variant">
                        <ServiceLink id={c.from} onPick={setPinned} /> {c.what}
                      </li>
                    ))}
                  </ul>
                </Row>
              )}

              {info.scopes && (
                <Row label="OAuth2 scopes">
                  <span className="flex flex-wrap gap-1">
                    {info.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-sm border border-dark-outline-variant px-1.5 py-0.5 font-mono text-mono-sm text-dark-on-surface-variant"
                      >
                        {scope}
                      </span>
                    ))}
                  </span>
                </Row>
              )}

              {info.note && (
                <p className="flex items-start gap-2 font-mono text-mono-sm text-status-amber">
                  <Icon name="info" className="text-[16px]" />
                  <span>{info.note}</span>
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm p-gutter-md">
              <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                Nothing selected. Hover or tap a service on the map.
              </p>
              <ul className="flex flex-col gap-1 font-mono text-mono-sm text-dark-on-surface-variant">
                <li>nginx and the admin panel are the only entry points.</li>
                <li>Browsers reach services only through api-gateway.</li>
                <li>Services call each other directly with Feign, by name, through Eureka.</li>
                <li>Every service owns its own MySQL database.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-mono-sm text-dark-on-surface-variant">{label}</span>
      <div>{children}</div>
    </div>
  );
}

function ServiceLink({ id, onPick }: { id: ServiceId; onPick: (id: ServiceId) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      className="rounded-sm text-dark-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-indigo-bright"
    >
      {SERVICES[id].short}
    </button>
  );
}
