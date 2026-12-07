let prefetched = false;

export const loadWorldChunk = () => import("@/components/experience/World");
export const loadChessBoardChunk = () => import("@/components/portfolio/ChessBoard");
export const loadAchievementDrumChunk = () => import("@/components/portfolio/AchievementDrum");
export const loadLeadershipCubeChunk = () => import("@/components/portfolio/LeadershipCube");

type IdleCapableWindow = Window & {
  requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
  cancelIdleCallback?: (handle: number) => void;
};

/**
 * Predictively prefetch heavy below-the-fold lazy chunks during browser idle time
 * after the Hero paints so interactive 3D/chess widgets open instantaneously on scroll.
 */
export function scheduleIdlePrefetch(): () => void {
  if (typeof window === "undefined" || prefetched || import.meta.env.MODE === "test") {
    return () => {};
  }

  const win = window as IdleCapableWindow;
  let cancelled = false;
  let idleId: number | null = null;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const runPrefetch = () => {
    if (cancelled || prefetched) return;
    prefetched = true;
    const tasks = [
      loadWorldChunk,
      loadAchievementDrumChunk,
      loadChessBoardChunk,
      loadLeadershipCubeChunk,
    ];
    tasks.forEach((loader, idx) => {
      globalThis.setTimeout(() => {
        if (!cancelled) void loader().catch(() => {});
      }, idx * 120);
    });
  };

  if (typeof win.requestIdleCallback === "function") {
    idleId = win.requestIdleCallback(runPrefetch, { timeout: 1400 });
  } else {
    timeoutId = globalThis.setTimeout(runPrefetch, 320);
  }

  return () => {
    cancelled = true;
    if (idleId !== null && typeof win.cancelIdleCallback === "function") {
      win.cancelIdleCallback(idleId);
    }
    if (timeoutId !== null) {
      globalThis.clearTimeout(timeoutId);
    }
  };
}
