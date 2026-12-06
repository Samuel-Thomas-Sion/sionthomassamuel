import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const MotionContext = createContext({ paused: false, reduced: false, entered: true, terrainReady: true });
export const usePortfolioMotion = () => useContext(MotionContext);

export function MotionProvider({
  children,
  entered = true,
  terrainReady,
}: {
  children: ReactNode;
  entered?: boolean;
  terrainReady?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMedia = () => setReduced(media.matches);
    const updateVisibility = () => setPaused(document.hidden);
    updateMedia();
    updateVisibility();
    media.addEventListener('change', updateMedia);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      media.removeEventListener('change', updateMedia);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  return (
    <MotionContext.Provider value={{ paused, reduced, entered, terrainReady: terrainReady ?? entered }}>
      <div className="portfolio-motion" data-motion={paused || reduced ? 'calm' : 'full'}>
        {children}
      </div>
    </MotionContext.Provider>
  );
}