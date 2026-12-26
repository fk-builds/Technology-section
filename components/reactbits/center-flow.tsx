"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { CalendarCheck, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CenterFlowNode {
  id: string;
  label: string;
  subtitle?: string;
  description?: string;
  href?: string;
  ctaLabel?: string;
  iconSrc?: string;
  icon?: React.ReactNode;
  side: "left" | "right";
}

export interface CenterFlowProps {
  nodes?: CenterFlowNode[];
  centerLogoSrc?: string;
  centerTitle?: string;
  centerSubtitle?: string;
  direction?: "in" | "out";
  curvature?: number;
  pulseDuration?: number;
  pulseInterval?: number;
  lineColor?: string;
  pulseColor?: string;
  glowColor?: string;
  maxGlowIntensity?: number;
  glowDecay?: number;
  paused?: boolean;
  disableBlinking?: boolean;
  className?: string;
  onNodeSelect?: (node: CenterFlowNode) => void;
}

export const WORKSHOP_FLOW_NODES: CenterFlowNode[] = [
  {
    id: "obd",
    label: "OBD-II Diagnostics",
    subtitle: "Live scan & fault codes",
    description:
      "Connect the Launch X431 scanner to read engine codes, fuel trims, and live sensor readings.",
    href: "/services/obd-diagnostics/",
    ctaLabel: "View Diagnostics",
    iconSrc: "/site/icons3d/icon_3d_dashboard.png",
    side: "left",
  },
  {
    id: "injectors",
    label: "Injectors & Plugs",
    subtitle: "Ultrasonic clean & test",
    description:
      "Clean injectors in an ultrasonic bath, compare spray patterns, and inspect spark plugs.",
    href: "/services/throttle-injector-cleaning/",
    ctaLabel: "View Service",
    iconSrc: "/site/icons3d/icon_3d_settings.png",
    side: "left",
  },
  {
    id: "tuning",
    label: "Full Engine Tuning",
    subtitle: "Throttle, tappets & road test",
    description:
      "Throttle body cleaning, idle reset, valve clearance check, and a final post-service scan.",
    href: "/services/computer-engine-tuning/",
    ctaLabel: "View Tuning",
    iconSrc: "/site/icons3d/icon_3d_wrench.png",
    side: "left",
  },
  {
    id: "pricing",
    label: "Packages & Rates",
    subtitle: "Rs. 1,000 – Rs. 4,000",
    description:
      "Clear upfront rates for basic scans, EFI service, and the full 7-step tuning package.",
    href: "/pricing/",
    ctaLabel: "See Pricing",
    iconSrc: "/site/icons3d/icon_3d_pricing.png",
    side: "right",
  },
  {
    id: "gallery",
    label: "Workshop Gallery",
    subtitle: "Inside our tuning bay",
    description:
      "Photos of our equipment, workshop bay, and diagnostic bench in Hayatabad, Peshawar.",
    href: "/work/",
    ctaLabel: "Open Gallery",
    iconSrc: "/site/icons3d/icon_3d_gallery.png",
    side: "right",
  },
  {
    id: "book",
    label: "Book a Visit",
    subtitle: "Daily 9:30 AM – 7:00 PM",
    description:
      "Request an appointment online or call Shehzad directly before bringing your car in.",
    href: "/book-appointment",
    ctaLabel: "Book Appointment",
    icon: <CalendarCheck className="size-5 text-white" strokeWidth={1.9} />,
    side: "right",
  },
];

interface TravelPulse {
  id: number;
  nodeIndex: number;
  startedAt: number;
  duration: number;
}

const VIEW_W = 1000;
const VIEW_H = 440;
const HUB_X = 500;
const HUB_Y = 220;

function computeNodeCoords(
  nodes: CenterFlowNode[],
  curvature: number,
): Array<{ x: number; y: number; path: string }> {
  const leftNodes = nodes.filter((n) => n.side === "left");
  const rightNodes = nodes.filter((n) => n.side === "right");

  const coords = new Map<string, { x: number; y: number; path: string }>();

  const placeGroup = (group: CenterFlowNode[], isLeft: boolean) => {
    const x = isLeft ? 196 : 804;
    const hubAnchorX = isLeft ? HUB_X - 72 : HUB_X + 72;
    const span = group.length > 1 ? 290 : 0;
    const startY = HUB_Y - span / 2;

    group.forEach((node, idx) => {
      const y =
        group.length === 1 ? HUB_Y : startY + (span / (group.length - 1)) * idx;
      const dx = hubAnchorX - x;
      const bend = Math.max(0, curvature) * 0.56;
      const c1x = x + dx * bend;
      const c2x = hubAnchorX - dx * bend;
      const c1y = y;
      const c2y = HUB_Y;
      const path = `M ${x} ${y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${hubAnchorX} ${HUB_Y}`;
      coords.set(node.id, { x, y, path });
    });
  };

  placeGroup(leftNodes, true);
  placeGroup(rightNodes, false);

  return nodes.map(
    (n) => coords.get(n.id) ?? { x: HUB_X, y: HUB_Y, path: `M ${HUB_X} ${HUB_Y} L ${HUB_X} ${HUB_Y}` },
  );
}

export function CenterFlow({
  nodes = WORKSHOP_FLOW_NODES,
  centerLogoSrc = "/logo-3d-hd.png",
  centerTitle = "Shehzad Auto Tuning",
  centerSubtitle = "Every service connects through one diagnostic hub",
  direction = "in",
  curvature = 0.85,
  pulseDuration = 1.65,
  pulseInterval = 1.15,
  lineColor = "rgba(18, 19, 22, 0.14)",
  pulseColor = "#d9381e",
  glowColor = "rgba(217, 56, 30, 0.28)",
  maxGlowIntensity = 1,
  glowDecay = 0.92,
  paused = false,
  disableBlinking = false,
  className,
  onNodeSelect,
}: CenterFlowProps) {
  const uid = useId().replace(/:/g, "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? "");
  const [hubGlow, setHubGlow] = useState(0);
  const [pulses, setPulses] = useState<TravelPulse[]>([]);
  const pulseCounterRef = useRef(0);
  const nextAutoIdxRef = useRef(0);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const pulseRefs = useRef<Map<number, SVGCircleElement | null>>(new Map());
  const glowRef = useRef(0);

  const reducedMotion = useMemo(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const geometry = useMemo(
    () => computeNodeCoords(nodes, curvature),
    [nodes, curvature],
  );

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === activeId) ?? nodes[0],
    [nodes, activeId],
  );

  const launchPulse = useCallback(
    (nodeIndex: number) => {
      if (reducedMotion || nodeIndex < 0 || nodeIndex >= nodes.length) return;
      const id = ++pulseCounterRef.current;
      const now = performance.now();
      setPulses((prev) => [
        ...prev.slice(-10),
        { id, nodeIndex, startedAt: now, duration: pulseDuration * 1000 },
      ]);
      if (direction === "out") {
        glowRef.current = Math.min(maxGlowIntensity, glowRef.current + 0.55);
      }
    },
    [direction, maxGlowIntensity, nodes.length, pulseDuration, reducedMotion],
  );

  useEffect(() => {
    if (paused || reducedMotion || disableBlinking || nodes.length === 0) return;
    const interval = window.setInterval(() => {
      const idx = nextAutoIdxRef.current % nodes.length;
      nextAutoIdxRef.current = (idx + 1) % nodes.length;
      launchPulse(idx);
    }, Math.max(450, pulseInterval * 1000));
    return () => window.clearInterval(interval);
  }, [disableBlinking, launchPulse, nodes.length, paused, pulseInterval, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const tick = (now: number) => {
      const finished: number[] = [];

      pulses.forEach((pulse) => {
        const pathEl = pathRefs.current[pulse.nodeIndex];
        const dotEl = pulseRefs.current.get(pulse.id);
        if (!pathEl || !dotEl) return;

        const rawT = (now - pulse.startedAt) / pulse.duration;
        if (rawT >= 1) {
          finished.push(pulse.id);
          if (direction === "in") {
            glowRef.current = Math.min(maxGlowIntensity, glowRef.current + 0.65);
          }
          return;
        }
        const eased =
          rawT < 0.5
            ? 2 * rawT * rawT
            : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        const progress = direction === "in" ? eased : 1 - eased;
        const len = pathEl.getTotalLength();
        const pt = pathEl.getPointAtLength(Math.max(0, Math.min(len, progress * len)));
        dotEl.setAttribute("cx", pt.x.toFixed(1));
        dotEl.setAttribute("cy", pt.y.toFixed(1));
        const fade = Math.sin(rawT * Math.PI);
        dotEl.setAttribute("opacity", Math.max(0, Math.min(1, fade * 1.15)).toFixed(2));
      });

      if (finished.length > 0) {
        setPulses((prev) => prev.filter((p) => !finished.includes(p.id)));
      }

      if (glowRef.current > 0.01) {
        glowRef.current *= glowDecay;
        setHubGlow(glowRef.current);
      } else if (hubGlow !== 0) {
        glowRef.current = 0;
        setHubGlow(0);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [direction, glowDecay, hubGlow, maxGlowIntensity, pulses, reducedMotion]);

  const leftNodes = nodes.filter((n) => n.side === "left");
  const rightNodes = nodes.filter((n) => n.side === "right");

  const handleSelect = (node: CenterFlowNode, index: number) => {
    setActiveId(node.id);
    launchPulse(index);
    onNodeSelect?.(node);
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-border bg-background/95 p-5 sm:p-7",
        className,
      )}
    >
      {/* Desktop interactive hub diagram */}
      <div className="relative mx-auto hidden w-full max-w-[1000px] md:block" style={{ aspectRatio: "1000 / 440" }}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id={`cf-glow-${uid}`} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {nodes.map((node, index) => {
            const isActive = hoveredId === node.id || activeId === node.id;
            return (
              <path
                key={node.id}
                ref={(el) => {
                  pathRefs.current[index] = el;
                }}
                d={geometry[index]?.path}
                fill="none"
                stroke={isActive ? pulseColor : lineColor}
                strokeWidth={isActive ? 2.4 : 1.5}
                strokeLinecap="round"
                opacity={isActive ? 0.92 : 0.85}
                style={{ transition: "stroke 220ms ease, stroke-width 220ms ease, opacity 220ms ease" }}
              />
            );
          })}

          {pulses.map((pulse) => (
            <circle
              key={pulse.id}
              ref={(el) => {
                if (el) pulseRefs.current.set(pulse.id, el);
                else pulseRefs.current.delete(pulse.id);
              }}
              r={5.2}
              fill={pulseColor}
              filter={`url(#cf-glow-${uid})`}
              opacity={0}
            />
          ))}
        </svg>

        {/* Left Nodes */}
        <div className="absolute left-0 top-1/2 flex w-[235px] -translate-y-1/2 flex-col gap-5">
          {leftNodes.map((node) => {
            const globalIndex = nodes.findIndex((n) => n.id === node.id);
            const isActive = activeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredId(node.id);
                  launchPulse(globalIndex);
                }}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(node.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => handleSelect(node, globalIndex)}
                className={cn(
                  "flex min-h-[76px] w-full items-center gap-3 rounded-xl border bg-background px-3.5 py-3 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isActive
                    ? "border-primary shadow-md -translate-y-0.5"
                    : "border-border hover:border-foreground/30 hover:-translate-y-0.5",
                )}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#121316]/95 p-1.5">
                  {node.iconSrc ? (
                    <img
                      src={node.iconSrc}
                      alt=""
                      className="size-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    node.icon
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {node.label}
                  </span>
                  {node.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {node.subtitle}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Center Hub */}
        <div
          className="absolute left-1/2 top-1/2 z-10 flex size-[154px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-border bg-background/95 text-center transition-transform duration-200"
          style={{
            boxShadow: `0 18px 46px -18px rgba(18, 19, 22, 0.24), 0 0 ${Math.round(
              22 + hubGlow * 48,
            )}px ${glowColor}`,
            transform: `translate(-50%, -50%) scale(${(1 + hubGlow * 0.045).toFixed(3)})`,
          }}
        >
          <img
            src={centerLogoSrc}
            alt={centerTitle}
            className="h-16 w-auto object-contain drop-shadow-[0_10px_18px_rgba(18,19,22,0.22)]"
            referrerPolicy="no-referrer"
          />
          <span className="mt-1.5 text-[11px] font-bold tracking-tight text-foreground">
            {centerTitle}
          </span>
        </div>

        {/* Right Nodes */}
        <div className="absolute right-0 top-1/2 flex w-[235px] -translate-y-1/2 flex-col gap-5">
          {rightNodes.map((node) => {
            const globalIndex = nodes.findIndex((n) => n.id === node.id);
            const isActive = activeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredId(node.id);
                  launchPulse(globalIndex);
                }}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(node.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => handleSelect(node, globalIndex)}
                className={cn(
                  "flex min-h-[76px] w-full items-center gap-3 rounded-xl border bg-background px-3.5 py-3 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isActive
                    ? "border-primary shadow-md -translate-y-0.5"
                    : "border-border hover:border-foreground/30 hover:-translate-y-0.5",
                )}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#121316]/95 p-1.5">
                  {node.iconSrc ? (
                    <img
                      src={node.iconSrc}
                      alt=""
                      className="size-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    node.icon
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {node.label}
                  </span>
                  {node.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {node.subtitle}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile responsive layout */}
      <div className="flex flex-col items-center gap-4 md:hidden">
        <div className="flex flex-col items-center gap-2 text-center">
          <img
            src={centerLogoSrc}
            alt={centerTitle}
            className="h-14 w-auto object-contain drop-shadow-[0_8px_16px_rgba(18,19,22,0.2)]"
            referrerPolicy="no-referrer"
          />
          <p className="text-sm font-bold text-foreground">{centerTitle}</p>
          <p className="text-xs text-muted-foreground">{centerSubtitle}</p>
        </div>
        <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
          {nodes.map((node, idx) => {
            const isActive = activeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelect(node, idx)}
                className={cn(
                  "flex min-h-[64px] w-full items-center gap-3 rounded-xl border bg-background px-3.5 py-3 text-left transition-colors",
                  isActive ? "border-primary" : "border-border",
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#121316]/95 p-1.5">
                  {node.iconSrc ? (
                    <img
                      src={node.iconSrc}
                      alt=""
                      className="size-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    node.icon
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {node.label}
                  </span>
                  {node.subtitle && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {node.subtitle}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected node details bar */}
      {activeNode && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">{activeNode.label}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{activeNode.description}</p>
          </div>
          {activeNode.href && (
            <a
              href={activeNode.href}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <span>{activeNode.ctaLabel ?? "Open"}</span>
              <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default CenterFlow;
