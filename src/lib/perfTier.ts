import { useEffect, useState, type RefObject } from 'react';
import { detectSoftwareGl } from '../three/studioUtils';

export type PerfTier = 'high' | 'balanced' | 'lite';

export interface PerfProfile {
  tier: PerfTier;
  reducedMotion: boolean;
  isTouchDevice: boolean;
  isSoftwareGl: boolean;
  maxDpr: number;
  allowLive3DDefault: boolean;
  allowShadows: boolean;
  contourSegments: [number, number];
}

let cachedProfile: PerfProfile | null = null;

export function getPerfProfile(): PerfProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'balanced',
      reducedMotion: false,
      isTouchDevice: false,
      isSoftwareGl: false,
      maxDpr: 1,
      allowLive3DDefault: false,
      allowShadows: false,
      contourSegments: [30, 18],
    };
  }
  if (cachedProfile) return cachedProfile;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const smallViewport = window.innerWidth < 768;
  const isSoftwareGl = detectSoftwareGl();

  let tier: PerfTier = 'high';
  if (
    reducedMotion ||
    isSoftwareGl ||
    smallViewport ||
    cores <= 4 ||
    (typeof mem === 'number' && mem <= 4)
  ) {
    tier = 'lite';
  } else if (isTouchDevice || cores <= 6 || (typeof mem === 'number' && mem <= 6)) {
    tier = 'balanced';
  }

  cachedProfile = {
    tier,
    reducedMotion,
    isTouchDevice,
    isSoftwareGl,
    maxDpr: tier === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
    allowLive3DDefault: tier === 'high' && !reducedMotion && !isSoftwareGl,
    allowShadows: tier === 'high' && !isSoftwareGl,
    contourSegments:
      tier === 'high' ? [48, 28] : tier === 'balanced' ? [30, 18] : [20, 12],
  };

  return cachedProfile;
}

/**
 * Tracks whether an element is currently visible in the viewport (with margin)
 * and whether the browser tab is active, preventing off-screen animation loops.
 */
export function useElementActive(
  ref: RefObject<Element | null>,
  rootMargin = '120px'
): boolean {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    typeof document === 'undefined' ? true : !document.hidden
  );

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, rootMargin]);

  return inView && tabVisible;
}
