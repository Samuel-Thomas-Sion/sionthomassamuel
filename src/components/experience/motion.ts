export const INTRO_DURATION_MS = 1000;
export const INTRO_EXIT_MS = 560;

export function introProgress(elapsed: number) {
  return Math.min(1, Math.max(0, elapsed / INTRO_DURATION_MS));
}

export function damp(current: number, target: number, dt: number, rate = 6) {
  return current + (target - current) * (1 - Math.exp(-rate * Math.min(dt, 0.05)));
}

export function containsPoint(points: readonly (readonly [number, number])[], point: readonly [number, number]) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i];
    const b = points[j];
    if (!a || !b) continue;
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}