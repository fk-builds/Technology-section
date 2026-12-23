import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { getPerfProfile, useElementActive } from '../lib/perfTier';
import { scheduleAfterDraw } from '../three/studioUtils';

interface WebGLHeroProps {
  onExplore: () => void;
  onJumpToExplorer: () => void;
}

const CONTOUR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vElevation;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 nUv = pos.xy * 0.24 + vec2(uTime * 0.04, -uTime * 0.025) + uPointer * 0.14;
    float e = noise(nUv) + 0.35 * sin(pos.x * 0.32 + uTime * 0.22) * cos(pos.y * 0.25 - uTime * 0.15);
    pos.z += e * 0.92;
    vElevation = pos.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CONTOUR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    float line = smoothstep(0.055, 0.0, abs(fract(vElevation * 4.0) - 0.5));
    float major = smoothstep(0.04, 0.0, abs(fract(vElevation * 1.0) - 0.5));

    float scanPos = fract(uTime * 0.09);
    float scanBand = exp(-pow((vUv.x - scanPos) * 8.0, 2.0));

    float edgeX = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    float edgeY = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float fade = edgeX * edgeY;

    float alpha = (line * 0.17 + major * 0.26 + line * scanBand * 0.5) * fade;
    vec3 col = mix(vec3(0.68, 0.71, 0.76), vec3(0.98, 0.99, 1.0), scanBand);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function WebGLHero({ onExplore, onJumpToExplorer }: WebGLHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(true);
  const isActive = useElementActive(sectionRef, '80px');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const perf = getPerfProfile();
    const isLite = perf.tier === 'lite';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: perf.tier === 'high' && !perf.isSoftwareGl,
        alpha: false,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    renderer.setPixelRatio(perf.maxDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x08080a, 1);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(h, 1), 0.1, 60);
    camera.position.set(0, 1.5, 11.2);

    // Lightweight adaptive GLSL contour field (zero particles, single draw call)
    const [segX, segY] = perf.contourSegments;
    const contourMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: CONTOUR_VERTEX,
      fragmentShader: CONTOUR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const contourGeo = new THREE.PlaneGeometry(30, 18, segX, segY);
    const contourMesh = new THREE.Mesh(contourGeo, contourMat);
    contourMesh.rotation.x = -Math.PI * 0.42;
    contourMesh.position.set(0, -1.7, -4.5);
    scene.add(contourMesh);

    // Minimalist wireframe calibration ring (1 extra draw call)
    const mechGroup = new THREE.Group();
    mechGroup.position.set(3.2, 0.35, -2.0);
    scene.add(mechGroup);

    const ringMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
    });
    const ringGeo = new THREE.EdgesGeometry(
      new THREE.TorusGeometry(2.55, 0.05, 6, isLite ? 32 : 48)
    );
    const outerRing = new THREE.LineSegments(ringGeo, ringMat);
    mechGroup.add(outerRing);

    const innerGeo = new THREE.EdgesGeometry(
      new THREE.CylinderGeometry(1.55, 1.55, 0.32, isLite ? 20 : 32, 1, true)
    );
    const innerRing = new THREE.LineSegments(innerGeo, ringMat);
    innerRing.rotation.x = Math.PI / 2;
    mechGroup.add(innerRing);

    // Pointer parallax (desktop non-reduced-motion only)
    const targetPointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      if (perf.reducedMotion || perf.isTouchDevice) return;
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (!perf.isTouchDevice && !perf.reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const onResize = () => {
      if (!mount) return;
      const nw = mount.clientWidth || window.innerWidth;
      const nh = mount.clientHeight || window.innerHeight;
      camera.aspect = nw / Math.max(nh, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const tick = (now?: number) => {
      if (disposed) return;

      // Immediately idle when scrolled off-screen or tab is hidden (zero wasted GPU cycles)
      if (!activeRef.current && !perf.reducedMotion) {
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 250);
        lastTs = performance.now();
        return;
      }

      const current = typeof now === 'number' ? now : performance.now();
      const dt = Math.min((current - lastTs) / 1000, 0.05) || 0.016;
      lastTs = current;
      if (!perf.reducedMotion) elapsed += dt;

      smoothPointer.x = THREE.MathUtils.damp(smoothPointer.x, targetPointer.x, 3.0, dt);
      smoothPointer.y = THREE.MathUtils.damp(smoothPointer.y, targetPointer.y, 3.0, dt);

      contourMat.uniforms.uTime.value = perf.reducedMotion ? 0.45 : elapsed;
      contourMat.uniforms.uPointer.value.copy(smoothPointer);

      mechGroup.rotation.y = elapsed * 0.1 + smoothPointer.x * 0.22;
      mechGroup.rotation.x = 0.24 + smoothPointer.y * 0.12;
      innerRing.rotation.z = -elapsed * 0.14;

      camera.position.x = smoothPointer.x * 0.35;
      camera.position.y = 1.5 + smoothPointer.y * 0.2;
      camera.lookAt(0, 0, -2.5);

      renderer.render(scene, camera);

      if (perf.reducedMotion) return;

      if (perf.isSoftwareGl) {
        scheduleAfterDraw(renderer, () => tick(), (id) => {
          timerId = id;
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      contourGeo.dispose();
      contourMat.dispose();
      ringGeo.dispose();
      innerGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#08080A] flex flex-col justify-between"
    >
      {/* Isolated lightweight WebGL canvas */}
      <div
        ref={mountRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {webglUnavailable && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(255,255,255,0.08),transparent_55%)]"
        />
      )}

      {/* Subtle directional readability scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#08080A]/65 via-transparent to-[#08080A] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#08080A]/88 via-[#08080A]/35 to-transparent pointer-events-none"
      />

      {/* Foreground Content */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-10 pt-28 md:pt-36 pb-10 flex-1 flex flex-col justify-center">
        <p className="text-xs md:text-sm text-zinc-400 tracking-wide mb-6">
          Shehzad Auto Tuning Workshop · Technology
        </p>

        <h1
          className="font-display font-semibold text-white tracking-[-0.035em] leading-[0.94] max-w-4xl uppercase"
          style={{ fontSize: 'clamp(2.75rem, 7vw, 6.2rem)', textWrap: 'balance' }}
        >
          Precision
          <br />
          Meets
          <br />
          Technology.
        </h1>

        <p className="mt-7 text-base md:text-lg text-zinc-300 max-w-xl leading-relaxed">
          Advanced diagnostic and cleaning technology for modern engine performance.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-3 px-7 py-3.5 text-sm font-medium bg-white text-[#08080A] hover:bg-zinc-200 transition-colors duration-150 rounded-sm cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Explore Showcase
            <ArrowDown className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onJumpToExplorer}
            className="text-sm text-zinc-300 hover:text-white transition-colors duration-150 underline underline-offset-8 decoration-white/30 hover:decoration-white cursor-pointer whitespace-nowrap"
          >
            Interactive Explorer
          </button>
        </div>
      </div>

      {/* Clean bottom index bar */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-10 pb-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-mono-num text-zinc-200">01</span>
          <span>Injector &amp; Spark Plug Cleaning Machine</span>
          <span aria-hidden="true" className="text-zinc-600">
            /
          </span>
          <span className="font-mono-num text-zinc-200">02</span>
          <span>Automotive Diagnostic Scanner</span>
        </div>
        <span className="font-mono-num text-zinc-500">Scroll to inspect</span>
      </div>
    </section>
  );
}
