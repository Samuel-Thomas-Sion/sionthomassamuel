import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider, usePortfolioMotion } from './MotionProvider';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
function Probe() { const motion = usePortfolioMotion(); return <output>{motion.paused ? 'paused' : motion.reduced ? 'reduced' : 'moving'}</output>; }
describe('visitor motion controls', () => {
  it('pauses and resumes the shared animation state', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<MotionProvider><Probe /></MotionProvider>);
    expect(screen.getByRole('status')).toHaveTextContent('moving');
    fireEvent.click(screen.getByRole('button', { name: 'Pause animations' }));
    expect(screen.getByRole('status')).toHaveTextContent('paused');
    fireEvent.click(screen.getByRole('button', { name: 'Resume animations' }));
    expect(screen.getByRole('status')).toHaveTextContent('moving');
  });
  it('honors the device reduced-motion preference', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<MotionProvider><Probe /></MotionProvider>);
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
  });
});