import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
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
  it('keeps the complete six-second sequence even after logo readiness', () => {
    render(<Preloader />);
    expect(screen.getByRole('status')).toBeTruthy();
    act(() => { image?.onload?.(); vi.advanceTimersByTime(5999); });
    expect(screen.getByRole('status')).not.toHaveClass('is-leaving');
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('status')).toHaveClass('is-leaving');
    act(() => { vi.advanceTimersByTime(450); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('finishes at six seconds plus its exit transition without waiting on assets', () => {
    render(<Preloader />);
    act(() => { vi.advanceTimersByTime(6000); });
    act(() => { vi.advanceTimersByTime(450); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('lets visitors skip the sequence', () => {
    const complete = vi.fn();
    render(<Preloader onComplete={complete} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip to site' }));
    act(() => { vi.advanceTimersByTime(450); });
    expect(screen.queryByRole('status')).toBeNull();
    expect(complete).toHaveBeenCalledOnce();
  });

  it('supports Escape and restores the previous scrolling state', () => {
    document.body.style.overflow = 'auto';
    render(<Preloader />);
    expect(screen.getByRole('button', { name: 'Skip to site' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    act(() => { vi.advanceTimersByTime(450); });
    expect(screen.queryByRole('status')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('notifies completion only once even when its callback changes', () => {
    const first = vi.fn();
    const second = vi.fn();
    const view = render(<Preloader onComplete={first} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip to site' }));
    act(() => { vi.advanceTimersByTime(450); });
    view.rerender(<Preloader onComplete={second} />);
    expect(first).toHaveBeenCalledOnce();
    expect(second).not.toHaveBeenCalled();
  });

  it('retains six-second timing but removes the fade for reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<Preloader />);
    act(() => { vi.advanceTimersByTime(5999); });
    expect(screen.getByRole('status')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(1); });
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('snaps scroll back to page 01 (top) after the loading sequence completes', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo');
    render(<Preloader />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip to site' }));
    act(() => { vi.advanceTimersByTime(450); });
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
  });
});