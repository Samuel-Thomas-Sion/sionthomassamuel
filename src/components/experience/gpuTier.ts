export type GpuTier = 'high' | 'medium' | 'low';

export interface GpuProfile {
  tier: GpuTier;
  isMobile: boolean;
  isSoftware: boolean;
  deviceDpr: number;
  maxDpr: number;
  terrainDpr: number;
  antialias: boolean;
  particleCount: number;
  prismCollarSegments: number;
  latheSegments: number;
}

let cachedProfile: GpuProfile | null = null;

function detectSoftwareRenderer(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const renderer = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

export function getGpuProfile(): GpuProfile {
  const isTest = import.meta.env.MODE === 'test';
  if (!isTest && cachedProfile) return cachedProfile;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      tier: 'medium',
      isMobile: false,
      isSoftware: false,
      deviceDpr: 1,
      maxDpr: 1.5,
      terrainDpr: 1.25,
      antialias: true,
      particleCount: 1000,
      prismCollarSegments: 32,
      latheSegments: 32,
    };
  }

  const deviceDpr = Math.max(1, window.devicePixelRatio || 1);
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isMobile = coarsePointer || window.innerWidth < 768;
  const isSoftware = detectSoftwareRenderer();

  let tier: GpuTier = 'high';
  if (isSoftware || cores <= 2 || memory <= 2 || (isMobile && cores <= 4)) {
    tier = 'low';
  } else if (isMobile || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  // Cap DPR at [1, 1.5] on mobile/low-power devices and [1, 2] on desktop.
  // Only disable MSAA when the actual rendered DPR reaches 2x, keeping 1x/1.5x edges sharp.
  const maxDpr = isSoftware
    ? 1
    : tier === 'low'
      ? Math.min(deviceDpr, 1.25)
      : tier === 'medium' || isMobile
        ? Math.min(deviceDpr, 1.5)
        : Math.min(deviceDpr, 2);

  const terrainDpr = isSoftware
    ? 1
    : tier === 'low'
      ? 1
      : tier === 'medium' || isMobile
        ? Math.min(deviceDpr, 1.5)
        : Math.min(deviceDpr, 2);

  const antialias = !isSoftware && tier !== 'low' && terrainDpr < 2;

  const profile: GpuProfile = {
    tier,
    isMobile,
    isSoftware,
    deviceDpr,
    maxDpr,
    terrainDpr,
    antialias,
    particleCount: tier === 'high' ? 1500 : tier === 'medium' ? 1000 : 550,
    prismCollarSegments: tier === 'high' ? 36 : tier === 'medium' ? 28 : 20,
    latheSegments: tier === 'high' ? 40 : tier === 'medium' ? 32 : 24,
  };

  if (!isTest) cachedProfile = profile;
  return profile;
}
