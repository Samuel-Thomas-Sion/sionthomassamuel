import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import { BrandMark } from '@/components/branding/BrandMark';
import { usePortfolioMotion } from './MotionProvider';
import type { Mode } from './World';

const World = lazy(() => import('./World'));

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function SupportedWorld({ mode, focus = 0, fallback }: { mode: Mode; focus?: number; fallback?: ReactNode }) {
  const [supported, setSupported] = useState(false);
  const { reduced, entered } = usePortfolioMotion();
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
      setSupported(Boolean(context));
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setSupported(false);
    }
  }, []);
  return supported && !reduced && entered ? (
    <World mode={mode} focus={focus} />
  ) : fallback ? (
    <Fallback mode={mode} fallback={fallback} />
  ) : (
    <Fallback mode={mode} />
  );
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