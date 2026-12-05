import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

/** Change resolution only after a sustained frame sample, never per frame. */
export function Quality({ animated, root }: { animated: boolean; root: React.RefObject<HTMLDivElement | null> }) {
  const setDpr = useThree(state => state.setDpr);
  const samples = useRef({ frames: 0, elapsed: 0, slow: 0, tier: 1.25 });
  useFrame((state, dt) => {
    if (!animated || document.hidden || dt > .5) return;
    const sample = samples.current;
    sample.frames++;
    sample.elapsed += dt;
    if (dt > .035) sample.slow++;
    if (sample.elapsed < 4 || sample.frames < 12) return;
    const fraction = sample.slow / sample.frames;
    const next = fraction > .45 ? 1 : fraction < .08 ? 1.25 : sample.tier;
    if (next !== sample.tier) { sample.tier = next; setDpr(next); }
    if (import.meta.env.DEV && root.current) {
      root.current.dataset['graphics'] = JSON.stringify({ calls: state.gl.info.render.calls, triangles: state.gl.info.render.triangles, dpr: sample.tier, fps: Math.round(sample.frames / sample.elapsed) });
    }
    sample.frames = 0; sample.elapsed = 0; sample.slow = 0;
  });
  return null;
}