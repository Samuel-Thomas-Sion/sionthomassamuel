/**
 * Single unified, delta-time-normalized requestAnimationFrame ticker.
 * - Consolidates cursor trail, 3D tilt springs, inertial scroll physics,
 *   and 2D atmosphere motion into ONE browser rAF callback per frame.
 * - Automatically sleeps when zero subscribers are active (0% idle CPU).
 * - Automatically pauses on `visibilitychange` when the browser tab is hidden
 *   and resumes cleanly with clamped delta-time when visible again.
 */

export type RafCallback = (dt: number, now: number) => void;

type Subscription = {
  id: number;
  fn: RafCallback;
  priority: number;
  active: boolean;
};

let nextId = 1;
const subs = new Map<number, Subscription>();
let ordered: Subscription[] = [];
let dirty = false;

let rafId = 0;
let lastTime = 0;
let visBound = false;

function rebuildOrder() {
  ordered = Array.from(subs.values()).sort((a, b) => a.priority - b.priority);
  dirty = false;
}

function hasActiveSubs(): boolean {
  for (const s of subs.values()) {
    if (s.active) return true;
  }
  return false;
}

function step(now: number) {
  rafId = 0;
  if (typeof document !== "undefined" && document.hidden) {
    lastTime = 0;
    return;
  }

  const dt = lastTime > 0 ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
  lastTime = now;

  if (dirty) rebuildOrder();

  let anyActive = false;
  for (let i = 0; i < ordered.length; i += 1) {
    const sub = ordered[i];
    if (!sub || !sub.active) continue;
    sub.fn(dt, now);
    if (sub.active) anyActive = true;
  }

  if (anyActive && !(typeof document !== "undefined" && document.hidden)) {
    rafId = requestAnimationFrame(step);
  } else {
    lastTime = 0;
  }
}

function kick() {
  if (rafId || typeof window === "undefined") return;
  if (typeof document !== "undefined" && document.hidden) return;
  if (!hasActiveSubs()) return;
  lastTime = performance.now();
  rafId = requestAnimationFrame(step);
}

function handleVisibility() {
  if (typeof document === "undefined") return;
  if (document.hidden) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = 0;
  } else {
    kick();
  }
}

function ensureVisibilityListener() {
  if (visBound || typeof document === "undefined") return;
  visBound = true;
  document.addEventListener("visibilitychange", handleVisibility);
}

export interface RafTaskHandle {
  /** Wake this task so it runs on the next unified rAF frame. */
  wake: () => void;
  /** Put this task to sleep (unified ticker stops completely when all tasks sleep). */
  sleep: () => void;
  /** Permanently unsubscribe and release resources. */
  dispose: () => void;
}

/**
 * Registers a task with the unified rAF ticker.
 * Lower priority numbers execute earlier in the frame (e.g. physics: 0, cursor: 10, atmosphere: 20).
 */
export function registerRafTask(
  fn: RafCallback,
  options: { priority?: number; startActive?: boolean } = {},
): RafTaskHandle {
  ensureVisibilityListener();
  const id = nextId++;
  const sub: Subscription = {
    id,
    fn,
    priority: options.priority ?? 10,
    active: options.startActive ?? false,
  };
  subs.set(id, sub);
  dirty = true;
  if (sub.active) kick();

  return {
    wake() {
      if (!subs.has(id)) return;
      if (!sub.active) {
        sub.active = true;
        kick();
      } else if (!rafId) {
        kick();
      }
    },
    sleep() {
      sub.active = false;
    },
    dispose() {
      sub.active = false;
      subs.delete(id);
      dirty = true;
      if (!hasActiveSubs() && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      }
    },
  };
}
