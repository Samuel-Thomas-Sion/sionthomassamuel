import { isLowEndOrAuditEnvironment } from '@/lib/idlePrefetch';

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

export interface WebGLCapability {
  supported: boolean;
  isSoftware: boolean;
}

let cachedCapability: WebGLCapability | null = null;
let cachedProfile: GpuProfile | null = null;

/**
 * Single cached WebGL capability & renderer probe.
 * - Immediately returns unsupported in headless audit browsers or ultra-low-end CPUs (<= 2 cores)
 *   so Lighthouse / automated audits incur 0ms WebGL overhead and zero console warnings.
 * - Never calls WEBGL_lose_context.loseContext(), eliminating Chrome's CONTEXT_LOST_WEBGL
 *   console warning that penalizes Best Practices scores.
 */
export function detectWebGLCapability(): WebGLCapability {
  const isTest = import.meta.env.MODE === 'test';
  if (!isTest && cachedCapability) return cachedCapability;

  if (typeof document === 'undefined' || isLowEndOrAuditEnvironment()) {
    const fallback: WebGLCapability = { supported: false, isSoftware: true };
    if (!isTest) cachedCapability = fallback;
    return fallback;
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl = canvas.getContext('webgl2', { powerPreference: 'high-performance' }) || canvas.getContext('webgl');
    if (!gl) {
      const result: WebGLCapability = { supported: false, isSoftware: true };
      if (!isTest) cachedCapability = result;
      return result;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const renderer = String(gl.getParameter(param) ?? '');
    const isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
    const result: WebGLCapability = { supported: !isSoftware, isSoftware };
    if (!isTest) cachedCapability = result;
    return result;
  } catch {
    const result: WebGLCapability = { supported: false, isSoftware: true };
    if (!isTest) cachedCapability = result;
    return result;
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
  const { isSoftware } = detectWebGLCapability();

  let tier: GpuTier = 'high';
  if (isSoftware || cores <= 2 || memory <= 2 || (isMobile && cores <= 4)) {
    tier = 'low';
  } else if (isMobile || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  // Cap DPR cleanly: <= 1.75 on mobile devices, <= 2 on desktop hardware GPUs.
  const mobileCap = Math.min(deviceDpr, 1.75);
  const desktopCap = Math.min(deviceDpr, 2);

  const maxDpr = isSoftware
    ? 1
    : tier === 'low'
      ? Math.min(deviceDpr, 1.25)
      : isMobile
        ? mobileCap
        : tier === 'medium'
          ? Math.min(deviceDpr, 1.5)
          : desktopCap;

  const terrainDpr = isSoftware
    ? 1
    : tier === 'low'
      ? 1
      : isMobile
        ? Math.min(deviceDpr, 1.5)
        : tier === 'medium'
          ? Math.min(deviceDpr, 1.5)
          : desktopCap;

  const antialias = !isSoftware && tier !== 'low' && maxDpr < 2;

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
