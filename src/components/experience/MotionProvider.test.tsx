import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider, usePortfolioMotion } from './MotionProvider';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
});

function Probe() {
  const motion = usePortfolioMotion();
  return <output>{motion.paused ? 'paused' : motion.reduced ? 'reduced' : 'moving'}</output>;
}

describe('MotionProvider', () => {
  it('automatically pauses on hidden tab without rendering floating pause/restart buttons', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('moving');
    expect(screen.queryByRole('button', { name: /pause|resume|restart/i })).not.toBeInTheDocument();

    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByRole('status')).toHaveTextContent('paused');

    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByRole('status')).toHaveTextContent('moving');
  });

  it('honors the device reduced-motion preference', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
  });
});