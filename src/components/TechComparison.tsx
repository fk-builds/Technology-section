import { Check, Minus, MoveHorizontal } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { COMPARISON_ROWS, MACHINES, WORKSHOP_IMAGES } from '../data/technologies';

export function TechComparison() {
  const [splitPct, setSplitPct] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      id="comparison"
      className="bg-[#08080A] border-t border-white/10 py-24 md:py-32 px-6 md:px-10"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs text-zinc-400 mb-3">Side-by-Side Comparison</p>
            <h2
              className="font-display text-3xl md:text-5xl font-semibold text-white tracking-tight leading-[1.05]"
              style={{ textWrap: 'balance' }}
            >
              Complementary systems for complete engine care.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Drag the divider across the viewport to compare both machines directly. Together they cover electronic fault analysis and physical fuel and ignition servicing.
          </p>
        </div>

        {/* Interactive Split-Screen Image Comparison Slider */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full aspect-[16/10] md:aspect-[21/9] overflow-hidden rounded-sm border border-white/12 bg-[#0f0f12] select-none touch-none cursor-ew-resize"
        >
          {/* Base Right Image: Diagnostic Scanner */}
          <img
            src={WORKSHOP_IMAGES.scanner}
            alt={MACHINES.scanner.imageAlt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />

          {/* Clipped Left Image: Injector & Spark Plug Cleaning Machine */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none will-change-[clip-path]"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <img
              src={WORKSHOP_IMAGES.injector}
              alt={MACHINES.injector.imageAlt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>

          {/* Measured bottom scrim for crisp labels */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none"
          />

          {/* Left Label */}
          <div className="absolute left-5 md:left-8 bottom-5 md:bottom-7 pointer-events-none max-w-[42%]">
            <p className="font-mono-num text-[11px] text-zinc-300">01</p>
            <p className="font-display text-sm md:text-lg font-medium text-white truncate">
              Injector &amp; Spark Plug Machine
            </p>
          </div>

          {/* Right Label */}
          <div className="absolute right-5 md:right-8 bottom-5 md:bottom-7 text-right pointer-events-none max-w-[42%]">
            <p className="font-mono-num text-[11px] text-zinc-300">02</p>
            <p className="font-display text-sm md:text-lg font-medium text-white truncate">
              Automotive Diagnostic Scanner
            </p>
          </div>

          {/* Vertical Hairline Handle */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-px bg-white/85 pointer-events-none"
            style={{ left: `${splitPct}%` }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#08080A] flex items-center justify-center shadow-lg">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          {/* Accessible range input for keyboard navigation */}
          <input
            type="range"
            min={8}
            max={92}
            value={Math.round(splitPct)}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            aria-label="Compare Injector Cleaning Machine and Diagnostic Scanner"
            className="sr-only"
          />
        </div>

        {/* Quick Preset Split Triggers */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSplitPct(85)}
              className="hover:text-white transition-colors cursor-pointer underline underline-offset-4 decoration-white/20 hover:decoration-white"
            >
              Focus Machine 01
            </button>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <button
              type="button"
              onClick={() => setSplitPct(50)}
              className="hover:text-white transition-colors cursor-pointer underline underline-offset-4 decoration-white/20 hover:decoration-white"
            >
              Split 50 / 50
            </button>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <button
              type="button"
              onClick={() => setSplitPct(15)}
              className="hover:text-white transition-colors cursor-pointer underline underline-offset-4 decoration-white/20 hover:decoration-white"
            >
              Focus Machine 02
            </button>
          </div>
          <span className="font-mono-num text-zinc-500">
            Divider · {Math.round(splitPct)}%
          </span>
        </div>

        {/* Factual Functional Comparison Matrix (exactly the 4 requested functions) */}
        <div className="mt-16 border-t border-white/15">
          <div className="hidden md:grid grid-cols-12 gap-6 py-4 border-b border-white/10 text-xs text-zinc-400">
            <div className="col-span-4">Workshop Function</div>
            <div className="col-span-4">01 · Injector &amp; Spark Plug Machine</div>
            <div className="col-span-4">02 · Automotive Diagnostic Scanner</div>
          </div>

          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.functionName}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 py-7 border-b border-white/10 items-start"
            >
              <div className="md:col-span-4 pr-4">
                <h3 className="font-display text-base md:text-lg font-medium text-white">
                  {row.functionName}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                  {row.description}
                </p>
              </div>

              <div className="md:col-span-4 flex items-start gap-3">
                <span className="mt-0.5 shrink-0 text-zinc-300" aria-hidden="true">
                  {row.injectorSupported === 'primary' ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : row.injectorSupported === 'secondary' ? (
                    <Check className="w-4 h-4 text-zinc-400" />
                  ) : (
                    <Minus className="w-4 h-4 text-zinc-600" />
                  )}
                </span>
                <div>
                  <span className="md:hidden block text-[11px] text-zinc-500 mb-0.5">
                    01 · Cleaning Machine
                  </span>
                  <p
                    className={`text-sm leading-relaxed ${
                      row.injectorSupported === 'none' ? 'text-zinc-500' : 'text-zinc-200'
                    }`}
                  >
                    {row.injectorRole}
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 flex items-start gap-3">
                <span className="mt-0.5 shrink-0 text-zinc-300" aria-hidden="true">
                  {row.scannerSupported === 'primary' ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : row.scannerSupported === 'secondary' ? (
                    <Check className="w-4 h-4 text-zinc-400" />
                  ) : (
                    <Minus className="w-4 h-4 text-zinc-600" />
                  )}
                </span>
                <div>
                  <span className="md:hidden block text-[11px] text-zinc-500 mb-0.5">
                    02 · Diagnostic Scanner
                  </span>
                  <p
                    className={`text-sm leading-relaxed ${
                      row.scannerSupported === 'none' ? 'text-zinc-500' : 'text-zinc-200'
                    }`}
                  >
                    {row.scannerRole}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
