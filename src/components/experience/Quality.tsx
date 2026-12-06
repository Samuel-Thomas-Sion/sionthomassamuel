import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

/** Change resolution only after a sustained frame sample, capped at Math.min(devicePixelRatio, 2). */
export function Quality({ animated, root }: { animated: boolean; root: React.RefObject<HTMLDivElement | null> }) {
  const setDpr = useThree((state) => state.setDpr);
  const maxDpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.75) : 1.5;
  const samples = useRef({ frames: 0, elapsed: 0, slow: 0, tier: Math.min(maxDpr, 1.5) });

  useFrame((state, dt) => {
    if (!animated || document.hidden || dt > 0.5) return;
    const sample = samples.current;
    sample.frames++;
    sample.elapsed += dt;
    if (dt > 0.03) sample.slow++;
    if (sample.elapsed < 2.5 || sample.frames < 12) return;
    const fraction = sample.slow / sample.frames;
    const targetHigh = Math.min(maxDpr, 1.75);
    const next = fraction > 0.35 ? 1 : fraction < 0.08 ? targetHigh : sample.tier;
    if (next !== sample.tier) {
      sample.tier = next;
      setDpr(next);
    }
    if (import.meta.env.DEV && root.current) {
      root.current.dataset['graphics'] = JSON.stringify({
        calls: state.gl.info.render.calls,
        triangles: state.gl.info.render.triangles,
        dpr: sample.tier,
        fps: Math.round(sample.frames / sample.elapsed),
      });
    }
    sample.frames = 0;
    sample.elapsed = 0;
    sample.slow = 0;
  });
  return null;
}