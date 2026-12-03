import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from './Preloader';

let image: { onload: (() => void) | null; onerror: (() => void) | null; complete: boolean; src: string };

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('Image', class {
    onload = null;
    onerror = null;
    complete = false;
    src = '';
    constructor() { image = this; }
  });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Initial portfolio loading', () => {
  it('exits immediately after logo readiness and its 300ms fade, with no minimum wait', () => {
    render(<Preloader />);
    expect(screen.getByRole('status')).toBeTruthy();
    act(() => { image.onload?.(); vi.advanceTimersByTime(350); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('does not block the portfolio if the logo fails', () => {
    render(<Preloader />);
    act(() => { image.onerror?.(); vi.advanceTimersByTime(350); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('removes the loader without a fade for reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<Preloader />);
    act(() => { image.onload?.(); vi.advanceTimersByTime(20); });
    expect(screen.queryByRole('status')).toBeNull();
  });
});