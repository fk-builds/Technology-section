import { useEffect, useRef, useState } from 'react';
import {
  MACHINE_HOTSPOTS,
  MACHINES,
  SHOWCASE_BEATS,
  type MachineId,
} from '../data/technologies';
import { getPerfProfile } from '../lib/perfTier';

type AnglePreset = 'auto' | 'hero' | 'detail' | 'low';

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function PinnedShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [anglePreset, setAnglePreset] = useState<AnglePreset>('auto');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const perf = getPerfProfile();
    setReducedMotion(perf.reducedMotion);
    if (perf.reducedMotion) return;

    const updateProgress = () => {
      rafRef.current = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = clamp(-rect.top / scrollable);
      if (Math.abs(next - progressRef.current) > 0.0015) {
        progressRef.current = next;
        setProgress(next);
      }
    };

    const onScroll = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Determine active beat and active machine cleanly
  const activeBeatIndex = SHOWCASE_BEATS.findIndex(
    (b, i) =>
      progress >= b.range[0] &&
      (progress < b.range[1] || i === SHOWCASE_BEATS.length - 1)
  );
  const activeBeat = SHOWCASE_BEATS[Math.max(0, activeBeatIndex)] || SHOWCASE_BEATS[0];
  const activeMachineId: MachineId = activeBeat.machine;
  const activeMachine = MACHINES[activeMachineId];
  const hotspots = MACHINE_HOTSPOTS[activeMachineId];
  const selectedHotspot = hotspots.find((h) => h.id === activeHotspotId) || null;

  // Reset hotspot when switching between the two machines
  useEffect(() => {
    setActiveHotspotId(null);
  }, [activeMachineId]);

  // Pure GPU-composited 3D perspective transition values (zero layout shifts, 60fps mobile)
  const cross = smoothstep(0.45, 0.55, progress);
  const injOpacity = 1 - cross;
  const scanOpacity = cross;

  const injLocal = clamp(progress / 0.5);
  const scanLocal = clamp((progress - 0.5) / 0.5);

  const getStageTransform = (machine: MachineId): string => {
    if (anglePreset === 'hero') {
      return machine === 'injector'
        ? 'perspective(1400px) rotateY(-6deg) rotateX(2deg) scale(1.02)'
        : 'perspective(1400px) rotateY(6deg) rotateX(3deg) scale(1.03)';
    }
    if (anglePreset === 'detail') {
      return machine === 'injector'
        ? 'perspective(1400px) rotateY(2deg) rotateX(1deg) scale(1.16) translate3d(4%, 4%, 0)'
        : 'perspective(1400px) rotateY(-2deg) rotateX(0deg) scale(1.18) translate3d(-2%, 2%, 0)';
    }
    if (anglePreset === 'low') {
      return machine === 'injector'
        ? 'perspective(1400px) rotateY(-10deg) rotateX(8deg) scale(1.08) translate3d(0, -2%, 0)'
        : 'perspective(1400px) rotateY(10deg) rotateX(9deg) scale(1.08) translate3d(0, -2%, 0)';
    }

    // Scroll-controlled cinematic camera angles
    if (machine === 'injector') {
      const rotY = lerp(-10, 8, injLocal);
      const rotX = lerp(6, -1.5, smoothstep(0.0, 0.7, injLocal));
      const scale = lerp(0.95, 1.12, smoothstep(0.08, 0.85, injLocal));
      const ty = lerp(3.5, -2.0, injLocal) - cross * 5;
      return `perspective(1400px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)}) translate3d(0, ${ty.toFixed(2)}%, 0)`;
    }

    const rotY = lerp(11, -7, scanLocal);
    const rotX = lerp(7, -1, smoothstep(0.05, 0.75, scanLocal));
    const scale = lerp(0.94, 1.11, smoothstep(0.1, 0.85, scanLocal));
    const ty = (1 - cross) * 5 + lerp(2.5, -1.5, scanLocal);
    return `perspective(1400px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)}) translate3d(0, ${ty.toFixed(2)}%, 0)`;
  };

  const jumpToMachine = (target: MachineId) => {
    const el = sectionRef.current;
    if (!el) return;
    setAnglePreset('auto');
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * (target === 'injector' ? 0.22 : 0.72),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollPct = Math.round(progress * 100);
  const scanLineTranslate = (progress * 260) % 100;

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className={`relative bg-[#09090C] border-t border-white/10 ${
        reducedMotion ? 'py-20' : 'h-[280vh] md:h-[340vh]'
      }`}
    >
      <div
        className={`${
          reducedMotion ? 'relative' : 'sticky top-0 h-[100svh]'
        } w-full overflow-hidden flex flex-col justify-between`}
      >
        {/* Main 3D-Inspired GPU-Composited Stage */}
        <div className="relative flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-10 pt-22 md:pt-28 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center min-h-0">
          {/* Left Narrative Rail */}
          <div className="lg:col-span-4 z-10 flex flex-col justify-center order-2 lg:order-1">
            <p className="font-mono-num text-xs text-zinc-400 mb-3 tracking-wide">
              {activeBeat.eyebrow}
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {activeBeat.title}
            </h2>
            <p className="mt-4 text-sm md:text-[15px] text-zinc-300 leading-relaxed max-w-sm">
              {activeBeat.body}
            </p>

            {/* Unboxed technical callout lines */}
            <ul className="mt-5 space-y-2 border-t border-white/12 pt-4 text-xs text-zinc-300">
              {activeBeat.callouts.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="w-4 h-px bg-white/45 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Selected Hotspot Detail Readout */}
            {selectedHotspot && (
              <div className="mt-5 pt-4 border-t border-white/20">
                <p className="text-xs font-medium text-white">{selectedHotspot.label}</p>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                  {selectedHotspot.detail}
                </p>
              </div>
            )}
          </div>

          {/* Right 3D-Inspired Product Stage */}
          <div className="lg:col-span-8 relative w-full aspect-[16/10] md:aspect-[16/9] order-1 lg:order-2 flex items-center justify-center">
            <div className="relative w-full h-full overflow-hidden rounded-sm border border-white/12 bg-[#0c0c10]">
              {/* Subtle technical grid background behind perspective layer */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />

              {/* Machine 01: Injector & Spark Plug Cleaning Machine */}
              <div
                className="absolute inset-0 flex items-center justify-center will-change-transform transition-opacity duration-200"
                style={{
                  opacity: reducedMotion ? (activeMachineId === 'injector' ? 1 : 0) : injOpacity,
                  pointerEvents: activeMachineId === 'injector' ? 'auto' : 'none',
                }}
              >
                <div
                  className="relative w-full h-full will-change-transform transition-transform duration-300 ease-out"
                  style={{
                    transform: getStageTransform('injector'),
                  }}
                >
                  <img
                    src={MACHINES.injector.imageUrl}
                    alt={MACHINES.injector.imageAlt}
                    decoding="async"
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />

                  {/* Interactive Hardware Hotspots */}
                  {activeMachineId === 'injector' &&
                    MACHINE_HOTSPOTS.injector.map((hs, idx) => {
                      const isOpen = activeHotspotId === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => setActiveHotspotId(isOpen ? null : hs.id)}
                          aria-label={`Inspect ${hs.label}`}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 rounded-full border text-[10px] font-mono-num flex items-center justify-center cursor-pointer transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                            isOpen
                              ? 'bg-white text-[#08080A] border-white scale-110'
                              : 'bg-[#08080A]/80 text-white border-white/60 hover:bg-white hover:text-[#08080A] hover:scale-105'
                          }`}
                          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Machine 02: Automotive Diagnostic Scanner */}
              <div
                className="absolute inset-0 flex items-center justify-center will-change-transform transition-opacity duration-200"
                style={{
                  opacity: reducedMotion ? (activeMachineId === 'scanner' ? 1 : 0) : scanOpacity,
                  pointerEvents: activeMachineId === 'scanner' ? 'auto' : 'none',
                }}
              >
                <div
                  className="relative w-full h-full will-change-transform transition-transform duration-300 ease-out"
                  style={{
                    transform: getStageTransform('scanner'),
                  }}
                >
                  <img
                    src={MACHINES.scanner.imageUrl}
                    alt={MACHINES.scanner.imageAlt}
                    decoding="async"
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />

                  {/* Interactive Hardware Hotspots */}
                  {activeMachineId === 'scanner' &&
                    MACHINE_HOTSPOTS.scanner.map((hs, idx) => {
                      const isOpen = activeHotspotId === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => setActiveHotspotId(isOpen ? null : hs.id)}
                          aria-label={`Inspect ${hs.label}`}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 rounded-full border text-[10px] font-mono-num flex items-center justify-center cursor-pointer transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                            isOpen
                              ? 'bg-white text-[#08080A] border-white scale-110'
                              : 'bg-[#08080A]/80 text-white border-white/60 hover:bg-white hover:text-[#08080A] hover:scale-105'
                          }`}
                          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Scroll-driven GPU scan line overlay (pure transform, zero blur/filter cost) */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-24 pointer-events-none opacity-25 will-change-transform"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)',
                    transform: `translate3d(${scanLineTranslate * 9.5}%, 0, 0)`,
                    left: '-12%',
                  }}
                />
              )}

              {/* Subtle bottom scrim inside frame */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent pointer-events-none"
              />

              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-zinc-300 pointer-events-none">
                <span className="truncate pr-2">{activeMachine.shortTitle}</span>
                <span className="font-mono-num text-zinc-400 shrink-0">
                  Tap markers to inspect
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Control Dock (Machine Selector + Interactive Perspective Presets) */}
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-10 pb-5 md:pb-7 z-20 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Machine Switch + Scroll Progress */}
          <div className="flex items-center gap-2 sm:gap-4 bg-[#0e0e12] border border-white/12 rounded-sm px-2.5 py-2 w-full sm:w-auto justify-between sm:justify-start">
            <button
              type="button"
              onClick={() => jumpToMachine('injector')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeMachineId === 'injector'
                  ? 'bg-white text-[#08080A]'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              01 Cleaning Machine
            </button>

            <div className="hidden md:block w-28 h-px bg-white/15 relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-white origin-left will-change-transform"
                style={{ width: '100%', transform: `scaleX(${scrollPct / 100})` }}
              />
            </div>

            <button
              type="button"
              onClick={() => jumpToMachine('scanner')}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeMachineId === 'scanner'
                  ? 'bg-white text-[#08080A]'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              02 Diagnostic Scanner
            </button>
          </div>

          {/* Interactive Camera Angle Presets */}
          <div className="flex items-center gap-1 bg-[#0e0e12] border border-white/12 rounded-sm p-1">
            {(
              [
                { id: 'auto', label: 'Scroll Angle' },
                { id: 'hero', label: '3/4' },
                { id: 'detail', label: 'Detail' },
                { id: 'low', label: 'Low' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAnglePreset(preset.id)}
                className={`px-2.5 py-1.5 text-xs rounded-sm whitespace-nowrap cursor-pointer transition-colors ${
                  anglePreset === preset.id
                    ? 'bg-white text-[#08080A] font-medium'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
