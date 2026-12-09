import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { getGpuProfile } from './gpuTier';

/** Change resolution only after a sustained frame sample, bounded by hardware GPU tier. */
export function Quality({ animated, root }: { animated: boolean; root: React.RefObject<HTMLDivElement | null> }) {
  const setDpr = useThree((state) => state.setDpr);
  const profile = getGpuProfile();
  const maxDpr = profile.maxDpr;
  const fallbackDpr = maxDpr > 1.5 ? 1.5 : maxDpr;
  const samples = useRef({ frames: 0, elapsed: 0, slow: 0, tier: maxDpr });

  useFrame((state, dt) => {
    if (!animated || document.hidden || dt > 0.5) return;
    const sample = samples.current;
    sample.frames++;
    sample.elapsed += dt;
    if (dt > 0.04) sample.slow++;
    if (sample.elapsed < 3.0 || sample.frames < 15) return;
    const fraction = sample.slow / sample.frames;
    const next = fraction > 0.65 ? fallbackDpr : fraction < 0.12 ? maxDpr : sample.tier;
    if (next !== sample.tier) {
      sample.tier = next;
      setDpr(next);
    }
    if (import.meta.env.DEV && root.current) {
      root.current.dataset['graphics'] = JSON.stringify({
        calls: state.gl.info.render.calls,
        triangles: state.gl.info.render.triangles,
        dpr: sample.tier,
        tier: profile.tier,
        fps: Math.round(sample.frames / sample.elapsed),
      });
    }
    sample.frames = 0;
    sample.elapsed = 0;
    sample.slow = 0;
  });
  return null;
}