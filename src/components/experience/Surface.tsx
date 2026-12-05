import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import { BrandMark } from '@/components/branding/BrandMark';
import { usePortfolioMotion } from './MotionProvider';

const World = lazy(() => import('./World'));

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function SupportedWorld({ mode }: { mode: 'terrain' | 'monogram' }) {
  const [supported, setSupported] = useState(false);
  const { reduced, entered } = usePortfolioMotion();
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    setSupported(Boolean(context));
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);
  return supported && !reduced && entered ? <World mode={mode} /> : <Fallback mode={mode} />;
}

function Fallback({ mode }: { mode: 'terrain' | 'monogram' }) {
  return mode === 'monogram' ? <div className="monogram-fallback"><BrandMark /></div> : <div className="terrain-fallback" />;
}

export function Surface({ mode }: { mode: 'terrain' | 'monogram' }) {
  const fallback = <Fallback mode={mode} />;
  return <GraphicsBoundary fallback={fallback}><ClientOnly fallback={fallback}><Suspense fallback={fallback}><SupportedWorld mode={mode} /></Suspense></ClientOnly></GraphicsBoundary>;
}