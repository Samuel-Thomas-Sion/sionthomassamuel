import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MotionContext = createContext({ paused: false, reduced: false, entered: true });
export const usePortfolioMotion = () => useContext(MotionContext);

export function MotionProvider({ children, entered = true }: { children: ReactNode; entered?: boolean }) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <MotionContext.Provider value={{ paused, reduced, entered }}>
    <div className="portfolio-motion" data-motion={paused || reduced ? 'calm' : 'full'}>{children}</div>
    <Button variant="outline" size="icon" className="motion-toggle" aria-label={paused ? 'Resume animations' : 'Pause animations'} title={paused ? 'Resume animations' : 'Pause animations'} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play className="size-4" /> : <Pause className="size-4" />}</Button>
  </MotionContext.Provider>;
}