import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import { BrandMark } from '@/components/branding/BrandMark';
import { loadWorldChunk } from '@/lib/idlePrefetch';
import { usePortfolioMotion } from './MotionProvider';
import type { Mode } from './World';

const loadWorld = loadWorldChunk;
const World = lazy(loadWorld);

let cachedWebGLSupport: boolean | null = null;
let worldPreloadStarted = false;

function detectWebGLSupport(): boolean {
  const isTest = import.meta.env.MODE === 'test';
  if (!isTest && cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const supported = Boolean(context);
    if (!isTest) cachedWebGLSupport = supported;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return supported;
  } catch {
    if (!isTest) cachedWebGLSupport = false;
    return false;
  }
}

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SupportedWorld({ mode, focus = 0, fallback }: { mode: Mode; focus?: number; fallback?: ReactNode }) {
  const isBackground = mode === 'terrain';
  const [supported, setSupported] = useState(false);
  const [nearViewport, setNearViewport] = useState(isBackground);
  const holderRef = useRef<HTMLDivElement>(null);
  const { reduced, entered, terrainReady } = usePortfolioMotion();

  useEffect(() => {
    const ok = detectWebGLSupport();
    setSupported(ok);
    // Warm the Three.js / World module chunk during the 6s intro so WebGL mounts instantaneously on entry.
    if (ok && !reduced && !worldPreloadStarted) {
      worldPreloadStarted = true;
      void loadWorld();
    }
  }, [reduced]);

  // Defer offscreen below-the-fold artifact canvases (medals, king) until scrolled near,
  // giving 100% of GPU startup bandwidth to the Hero atmosphere & prisms on entry.
  useEffect(() => {
    if (isBackground || nearViewport || !supported || reduced || !entered) return;
    const node = holderRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '480px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isBackground, nearViewport, supported, reduced, entered]);

  const readyToMount = isBackground ? terrainReady : entered && nearViewport;
  const shouldRenderWorld = supported && !reduced && readyToMount;

  if (shouldRenderWorld) {
    return <World mode={mode} focus={focus} />;
  }

  const content = fallback ? <Fallback mode={mode} fallback={fallback} /> : <Fallback mode={mode} />;
  if (isBackground) return content;

  return <div ref={holderRef}>{content}</div>;
}

function Fallback({ mode, fallback }: { mode: Mode; fallback?: ReactNode }) {
  if (fallback) return <>{fallback}</>;
  if (mode === 'monogram') {
    return (
      <div className="monogram-fallback">
        <BrandMark />
      </div>
    );
  }
  if (mode === 'terrain') {
    return <div className="terrain-fallback pointer-events-none" aria-hidden="true" />;
  }
  return null;
}

export function Surface({ mode, focus = 0, fallback: custom }: { mode: Mode; focus?: number; fallback?: ReactNode }) {
  const fallback = custom ? <Fallback mode={mode} fallback={custom} /> : <Fallback mode={mode} />;
  return (
    <GraphicsBoundary fallback={fallback}>
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          {custom ? (
            <SupportedWorld mode={mode} focus={focus} fallback={custom} />
          ) : (
            <SupportedWorld mode={mode} focus={focus} />
          )}
        </Suspense>
      </ClientOnly>
    </GraphicsBoundary>
  );
}