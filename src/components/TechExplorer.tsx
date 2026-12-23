import { Box, Eye, EyeOff, Image as ImageIcon, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MACHINES, type MachineId } from '../data/technologies';
import { getPerfProfile, useElementActive } from '../lib/perfTier';

type CameraPreset = 'hero' | 'front' | 'side' | 'rear';

const CAMERA_PRESETS: Record<
  MachineId,
  Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }>
> = {
  injector: {
    hero: { pos: [3.4, 2.35, 4.6], target: [0, 1.25, 0.05] },
    front: { pos: [0, 1.65, 5.1], target: [0, 1.25, 0] },
    side: { pos: [5.0, 1.75, 0.2], target: [0, 1.25, 0] },
    rear: { pos: [-2.4, 2.25, -4.6], target: [0, 1.25, 0] },
  },
  scanner: {
    hero: { pos: [2.9, 1.9, 4.4], target: [0, 1.24, 0] },
    front: { pos: [0, 1.35, 4.5], target: [0, 1.24, 0] },
    side: { pos: [4.6, 1.4, 0.3], target: [0, 1.24, 0] },
    rear: { pos: [-2.0, 1.75, -4.3], target: [0, 1.24, 0] },
  },
};

const STUDIO_ANGLES: Record<CameraPreset, { rx: number; ry: number; scale: number }> = {
  hero: { rx: 3, ry: -6, scale: 1.02 },
  front: { rx: 0, ry: 0, scale: 1.0 },
  side: { rx: 1, ry: 12, scale: 1.06 },
  rear: { rx: -4, ry: -10, scale: 1.08 },
};

export function TechExplorer() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inViewport = useElementActive(sectionRef, '100px');
  const activeRef = useRef(inViewport);

  const [selectedId, setSelectedId] = useState<MachineId>('injector');
  const [live3D, setLive3D] = useState(false);
  const [loading3D, setLoading3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [cycleRunning, setCycleRunning] = useState(true);
  const [detailToggle, setDetailToggle] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');
  const [dockVisible, setDockVisible] = useState(true);

  // Interactive GPU-only tilt state for lightweight Studio Mode
  const [tilt, setTilt] = useState({ rx: 3, ry: -6 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const selectedIdRef = useRef<MachineId>(selectedId);
  const cycleRunningRef = useRef(cycleRunning);
  const detailToggleRef = useRef(detailToggle);
  const camTargetRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: CAMERA_PRESETS.injector.hero.pos,
    target: CAMERA_PRESETS.injector.hero.target,
  });

  useEffect(() => {
    activeRef.current = inViewport;
  }, [inViewport]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    const p = CAMERA_PRESETS[selectedId].hero;
    camTargetRef.current = { active: true, pos: p.pos, target: p.target };
    setActivePreset('hero');
    setDetailToggle(false);
    setTilt({
      rx: STUDIO_ANGLES.hero.rx,
      ry: selectedId === 'injector' ? -6 : 6,
    });
  }, [selectedId]);

  useEffect(() => {
    cycleRunningRef.current = cycleRunning;
  }, [cycleRunning]);

  useEffect(() => {
    detailToggleRef.current = detailToggle;
  }, [detailToggle]);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const p = CAMERA_PRESETS[selectedIdRef.current][preset];
    camTargetRef.current = { active: true, pos: p.pos, target: p.target };
    const st = STUDIO_ANGLES[preset];
    setTilt({ rx: st.rx, ry: selectedIdRef.current === 'injector' ? st.ry : -st.ry });
  };

  // Lazy-load Three.js live 3D inspection ONLY when user actively requests it
  useEffect(() => {
    if (!live3D) return;
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;
    setLoading3D(true);

    (async () => {
      try {
        const [
          THREE,
          { OrbitControls },
          { createInjectorMachineModel },
          { createDiagnosticScannerModel },
          studio,
        ] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('../three/injectorMachineModel'),
          import('../three/diagnosticScannerModel'),
          import('../three/studioUtils'),
        ]);

        if (disposed || !mount) return;

        const perf = getPerfProfile();
        const isLite = perf.tier !== 'high';

        const renderer = studio.createConfiguredRenderer(
          mount.clientWidth || 800,
          mount.clientHeight || 540,
          perf.isSoftwareGl || isLite,
          false
        );
        renderer.setPixelRatio(perf.maxDpr);
        renderer.shadowMap.enabled = perf.allowShadows;
        renderer.setClearColor(0x0b0b0e, 1);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0b0b0e, 0.055);
        const envTex = studio.createStudioEnvironment(renderer, scene);
        studio.createStudioLights(scene, perf.isSoftwareGl || isLite);

        const floorGroup = studio.createFloorGrid(18, 18);
        scene.add(floorGroup);

        const shadow = studio.createContactShadowPlane(2.7, 0.5);
        scene.add(shadow.mesh);

        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isLite ? 2 : 4);
        const injectorRig = createInjectorMachineModel(perf.isSoftwareGl || isLite, maxAniso);
        const scannerRig = createDiagnosticScannerModel(perf.isSoftwareGl || isLite, maxAniso);
        scene.add(injectorRig.group);
        scene.add(scannerRig.group);

        const camera = new THREE.PerspectiveCamera(
          36,
          (mount.clientWidth || 800) / Math.max(mount.clientHeight || 540, 1),
          0.1,
          50
        );
        const initCam = CAMERA_PRESETS[selectedIdRef.current].hero;
        camera.position.set(...initCam.pos);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enablePan = false;
        controls.enableDamping = !perf.isSoftwareGl;
        controls.dampingFactor = 0.07;
        controls.minDistance = 2.8;
        controls.maxDistance = 8.4;
        controls.minPolarAngle = 0.25;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.target.set(...initCam.target);
        controls.update();

        const cancelTransition = () => {
          camTargetRef.current.active = false;
        };
        controls.addEventListener('start', cancelTransition);

        const onResize = () => {
          if (!mount) return;
          const w = mount.clientWidth || 800;
          const h = mount.clientHeight || 540;
          camera.aspect = w / Math.max(h, 1);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        const ro = new ResizeObserver(onResize);
        ro.observe(mount);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          setWebglFailed(true);
          setLive3D(false);
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);

        setLoading3D(false);

        const _posVec = new THREE.Vector3();
        const _tgtVec = new THREE.Vector3();
        let rafId = 0;
        let timerId = 0;
        let cycleVal = 1;
        let detailVal = 0;
        let elapsed = 0;
        let lastTs = performance.now();

        const tick = (now?: number) => {
          if (disposed) return;

          // Pause GPU work entirely when off-screen or tab hidden
          if (!activeRef.current) {
            timerId = window.setTimeout(() => {
              rafId = requestAnimationFrame(tick);
            }, 300);
            lastTs = performance.now();
            return;
          }

          const cur = typeof now === 'number' ? now : performance.now();
          const dt = Math.min((cur - lastTs) / 1000, 0.05) || 0.016;
          lastTs = cur;
          if (!perf.reducedMotion) elapsed += dt;

          const activeId = selectedIdRef.current;
          injectorRig.group.visible = activeId === 'injector';
          scannerRig.group.visible = activeId === 'scanner';

          cycleVal = THREE.MathUtils.damp(cycleVal, cycleRunningRef.current ? 1 : 0, 4.5, dt);
          detailVal = THREE.MathUtils.damp(detailVal, detailToggleRef.current ? 1 : 0, 5.0, dt);

          if (activeId === 'injector') {
            injectorRig.update(elapsed, cycleVal, detailVal);
          } else {
            scannerRig.update(elapsed, cycleVal, detailVal);
          }

          if (camTargetRef.current.active) {
            _posVec.set(...camTargetRef.current.pos);
            _tgtVec.set(...camTargetRef.current.target);
            camera.position.lerp(_posVec, 1 - Math.exp(-5.0 * dt));
            controls.target.lerp(_tgtVec, 1 - Math.exp(-5.0 * dt));
            if (camera.position.distanceTo(_posVec) < 0.03) {
              camTargetRef.current.active = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);

          if (perf.isSoftwareGl) {
            studio.scheduleAfterDraw(renderer, () => tick(), (id) => {
              timerId = id;
            });
          } else {
            rafId = requestAnimationFrame(tick);
          }
        };

        tick();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          clearTimeout(timerId);
          ro.disconnect();
          controls.removeEventListener('start', cancelTransition);
          controls.dispose();
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          injectorRig.dispose();
          scannerRig.dispose();
          envTex.dispose();
          shadow.texture.dispose();
          shadow.mesh.geometry.dispose();
          (shadow.mesh.material as { dispose: () => void }).dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === mount) {
            mount.removeChild(renderer.domElement);
          }
        };
      } catch {
        if (!disposed) {
          setWebglFailed(true);
          setLive3D(false);
          setLoading3D(false);
        }
      }
    })();

    return () => {
      disposed = true;
      setLoading3D(false);
      cleanup?.();
    };
  }, [live3D]);

  // Lightweight drag-to-tilt handlers for GPU Studio View
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (live3D) return;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (live3D || !dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setTilt((prev) => ({
      rx: Math.max(-14, Math.min(14, prev.rx - dy * 0.14)),
      ry: Math.max(-18, Math.min(18, prev.ry + dx * 0.18)),
    }));
  };

  const onStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const machine = MACHINES[selectedId];
  const studioScale = STUDIO_ANGLES[activePreset].scale * (detailToggle ? 1.12 : 1.0);

  return (
    <section
      id="explorer"
      ref={sectionRef}
      className="bg-[#09090C] border-t border-white/10 py-24 md:py-32 px-6 md:px-10"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Header + Two-Option Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs text-zinc-400 mb-3">Interactive Equipment Explorer</p>
            <h2
              className="font-display text-3xl md:text-5xl font-semibold text-white tracking-tight leading-[1.05]"
              style={{ textWrap: 'balance' }}
            >
              Inspect either machine in detail.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select workshop technology"
            className="inline-flex flex-col sm:flex-row bg-[#121216] border border-white/12 p-1 rounded-sm gap-1 self-start lg:self-end"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'injector'}
              onClick={() => setSelectedId('injector')}
              className={`px-4 py-2.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedId === 'injector'
                  ? 'bg-white text-[#08080A]'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              01. Injector &amp; Spark Plug Machine
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedId === 'scanner'}
              onClick={() => setSelectedId('scanner')}
              className={`px-4 py-2.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedId === 'scanner'
                  ? 'bg-white text-[#08080A]'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              02. Automotive Diagnostic Scanner
            </button>
          </div>
        </div>

        {/* Viewport: Fast GPU Studio Tilt Mode by default, optional on-demand Live 3D */}
        <div
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerUp}
          className="relative w-full h-[440px] sm:h-[520px] md:h-[600px] rounded-sm overflow-hidden border border-white/12 bg-[#0b0b0e] touch-none select-none"
        >
          {/* Fast GPU Studio 3D-Tilt Layer */}
          {!live3D && (
            <div className="relative w-full h-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
              <div
                className="relative w-full h-full will-change-transform transition-transform duration-200 ease-out"
                style={{
                  transform: `perspective(1400px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg) scale(${studioScale.toFixed(3)})`,
                }}
              >
                <img
                  src={machine.imageUrl}
                  alt={machine.imageAlt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center pointer-events-none"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#08080A]/65 via-transparent to-[#08080A]/25 pointer-events-none"
              />
            </div>
          )}

          {/* On-Demand Live WebGL 3D Canvas */}
          {live3D && (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {loading3D && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0b0b0e] text-xs font-mono-num text-zinc-400">
              Initializing interactive 3D view…
            </div>
          )}

          {/* Minimal Top-Left Viewport Identity */}
          <div className="absolute top-4 left-5 pointer-events-none">
            <p className="font-mono-num text-[11px] text-zinc-400">
              {machine.index} · {live3D ? 'Live 3D Mode' : 'Studio Perspective Mode'}
            </p>
            <p className="text-sm font-medium text-white mt-0.5">{machine.shortTitle}</p>
          </div>

          {/* Mode Toggle Top-Right (keeps mobile GPU cool until user explicitly opts into Live 3D) */}
          {!webglFailed && (
            <div className="absolute top-4 right-4 z-10">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLive3D((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#0e0e12]/95 border border-white/20 text-white hover:bg-white hover:text-[#08080A] transition-colors rounded-sm cursor-pointer whitespace-nowrap"
              >
                {live3D ? (
                  <>
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Studio View</span>
                  </>
                ) : (
                  <>
                    <Box className="w-3.5 h-3.5" />
                    <span>Launch Live 3D</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Bottom Unified Collapsible Control Dock */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-[94%] z-10">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDockVisible((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] text-zinc-300 hover:text-white bg-[#111115]/95 border border-white/12 rounded-sm cursor-pointer transition-colors"
            >
              {dockVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{dockVisible ? 'Hide Controls' : 'Show Controls'}</span>
            </button>

            {dockVisible && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="bg-[#0e0e12]/95 border border-white/12 rounded-sm px-2.5 py-2 flex flex-wrap items-center justify-center gap-2"
              >
                <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                  {(['hero', 'front', 'side', 'rear'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={`px-2.5 py-1.5 text-xs capitalize rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                        activePreset === p
                          ? 'bg-white text-[#08080A] font-medium'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {p === 'hero' ? '3/4' : p}
                    </button>
                  ))}
                </div>

                {live3D && (
                  <button
                    type="button"
                    onClick={() => setCycleRunning((c) => !c)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-200 hover:text-white bg-white/6 hover:bg-white/12 rounded-sm cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {cycleRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {selectedId === 'injector'
                        ? cycleRunning
                          ? 'Pause Cycle'
                          : 'Run Cycle'
                        : cycleRunning
                        ? 'Pause Scan'
                        : 'Run Scan'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDetailToggle((d) => !d)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                    detailToggle
                      ? 'bg-white text-[#08080A] font-medium'
                      : 'text-zinc-200 hover:text-white bg-white/6 hover:bg-white/12'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {live3D
                      ? selectedId === 'injector'
                        ? detailToggle
                          ? 'Lower Rail'
                          : 'Inspect Rail'
                        : detailToggle
                        ? 'Close Stand'
                        : 'Open Kickstand'
                      : detailToggle
                      ? 'Reset Zoom'
                      : 'Detail Zoom'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('hero')}
                  aria-label="Reset view"
                  className="inline-flex items-center justify-center w-8 h-8 text-zinc-300 hover:text-white rounded-sm cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Factual Technical Breakdown */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 border-t border-white/10 pt-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono-num text-xs text-zinc-400 mb-2">
                {machine.index} · Selected Equipment
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-semibold text-white tracking-tight">
                {machine.title}
              </h3>
            </div>
            <p className="text-sm md:text-base text-zinc-300 leading-relaxed">
              {machine.description}
            </p>

            <div className="space-y-4 pt-4 border-t border-white/10">
              {machine.notes.map((n) => (
                <div key={n.label} className="grid grid-cols-12 gap-4 text-sm">
                  <span className="col-span-4 text-zinc-500">{n.label}</span>
                  <span className="col-span-8 text-zinc-200">{n.detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h4 className="font-display text-base font-medium text-white mb-5 pb-3 border-b border-white/10">
                Core Capabilities
              </h4>
              <ul className="space-y-3.5 text-sm text-zinc-300 leading-relaxed">
                {machine.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-3">
                    <span className="mt-2 w-3 h-px bg-white/45 shrink-0" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-base font-medium text-white mb-5 pb-3 border-b border-white/10">
                Workshop Process
              </h4>
              <ol className="space-y-4">
                {machine.workflow.map((w) => (
                  <li key={w.step} className="flex items-start gap-4">
                    <span className="font-mono-num text-xs text-zinc-500 mt-0.5 shrink-0">
                      {w.step}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">{w.title}</p>
                      <p className="text-xs text-zinc-400 leading-relaxed mt-1">{w.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
