import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionProvider } from "@/components/experience/MotionProvider";
import { Effects } from "@/components/portfolio/Effects";
import { Leadership, Olympiads, Projects } from "@/components/portfolio/Sections";
import { ProjectShowcase } from "@/components/portfolio/ProjectShowcase";
import { Typewriter } from "@/components/portfolio/shared";
import { sound, soundEngine, type SoundState } from "@/utils/sound";

function createMockAudioContextClass() {
  const createdFilters: Array<{ type: string; frequency: { value: number }; Q: { value: number } }> = [];
  const createdCompressors: Array<{ threshold: { value: number }; ratio: { value: number } }> = [];
  const createdGains: Array<{ gain: { value: number } }> = [];
  const createdOscillators: Array<{ type: string; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];
  const createBufferSpy = vi.fn((channels: number, length: number, sampleRate: number) => ({
    numberOfChannels: channels,
    length,
    sampleRate,
    duration: length / sampleRate,
    getChannelData: () => new Float32Array(length),
  }));
  const resumeSpy = vi.fn(() => Promise.resolve());

  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });

  class MockAudioContext {
    state: AudioContextState = "running";
    sampleRate = 48000;
    currentTime = 0;
    destination = { connect: vi.fn() };
    resume = resumeSpy;
    close = vi.fn(() => Promise.resolve());
    createBuffer = createBufferSpy;

    createBiquadFilter = vi.fn(() => {
      const node = {
        type: "lowpass",
        frequency: makeParam(350),
        Q: makeParam(1),
        connect: vi.fn(),
      };
      createdFilters.push(node);
      return node;
    });

    createDynamicsCompressor = vi.fn(() => {
      const node = {
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack: makeParam(0.003),
        release: makeParam(0.25),
        connect: vi.fn(),
      };
      createdCompressors.push(node);
      return node;
    });

    createGain = vi.fn(() => {
      const node = {
        gain: makeParam(1),
        connect: vi.fn(),
      };
      createdGains.push(node);
      return node;
    });

    createStereoPanner = vi.fn(() => ({
      pan: makeParam(0),
      connect: vi.fn(),
    }));

    createOscillator = vi.fn(() => {
      const osc = {
        type: "sine",
        frequency: makeParam(440),
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      createdOscillators.push(osc);
      return osc;
    });

    createBufferSource = vi.fn(() => ({
      buffer: null as unknown,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }));
  }

  return {
    MockAudioContext,
    createdFilters,
    createdCompressors,
    createdGains,
    createdOscillators,
    createBufferSpy,
    resumeSpy,
  };
}

describe("Studio-Grade Tactile Mechanical Audio Engine", () => {
  const originalAudioContext = window.AudioContext;

  beforeEach(() => {
    window.localStorage.clear();
    soundEngine._resetForTests();
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: undefined,
    });
  });

  afterEach(() => {
    cleanup();
    soundEngine._resetForTests();
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: originalAudioContext,
    });
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("toggles SFX, persists preference in localStorage, and notifies subscribers", () => {
    const snapshots: SoundState[] = [];
    const unsubscribe = soundEngine.subscribe((state) => snapshots.push(state));

    expect(soundEngine.sfxEnabled).toBe(true);
    expect(sound.enabled).toBe(true);

    expect(soundEngine.toggleSfx()).toBe(false);
    expect(soundEngine.sfxEnabled).toBe(false);
    expect(window.localStorage.getItem("sts-audio-sfx")).toBe("0");

    expect(soundEngine.toggle()).toBe(true);
    expect(soundEngine.sfxEnabled).toBe(true);
    expect(window.localStorage.getItem("sts-audio-sfx")).toBe("1");
    expect(snapshots.length).toBeGreaterThanOrEqual(2);

    unsubscribe();
  });

  it("builds the 4200Hz low-pass -> -18dB/6:1 compressor -> 0.28 gain mastering chain and pre-generates white/pink noise buffers once", () => {
    const mock = createMockAudioContextClass();
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: mock.MockAudioContext,
    });

    soundEngine.unlockFromGesture();

    // Master pipeline parameters
    expect(mock.createdFilters[0]?.type).toBe("lowpass");
    expect(mock.createdFilters[0]?.frequency.value).toBe(4200);
    expect(mock.createdCompressors[0]?.threshold.value).toBe(-18);
    expect(mock.createdCompressors[0]?.ratio.value).toBe(6);
    expect(mock.createdGains[0]?.gain.value).toBe(0.28);

    // Pre-generated white + pink noise buffers created exactly once on init
    expect(mock.createBufferSpy).toHaveBeenCalledTimes(2);

    // Hover ticks are intentionally silent — zero oscillators allocated on hover
    const nowSpy = vi.spyOn(performance, "now");
    nowSpy.mockReturnValue(100);
    soundEngine.playHoverTick(0.2);
    soundEngine.hover(-0.3);
    expect(mock.createdOscillators.length).toBe(0);

    // Fire all active click/action voice profiles — zero additional AudioBuffer allocations
    nowSpy.mockReturnValue(300);
    soundEngine.playMechanicalSwitch(0);
    nowSpy.mockReturnValue(400);
    soundEngine.playChessSnap(false, 0);
    nowSpy.mockReturnValue(500);
    soundEngine.playChessSnap(true, 0.15);
    soundEngine.playDrawerChime();
    soundEngine.playDrawerClose();
    nowSpy.mockReturnValue(600);
    soundEngine.playConfirmPulse(0);

    // Still only the 2 pre-generated noise buffers — zero GC allocations during playback
    expect(mock.createBufferSpy).toHaveBeenCalledTimes(2);
    expect(mock.createdOscillators.length).toBeGreaterThanOrEqual(8);
  });

  it("safely no-ops all SFX profiles when AudioContext is unavailable", () => {
    expect(() => {
      soundEngine.unlockFromGesture();
      soundEngine.playHoverTick();
      soundEngine.playMechanicalSwitch();
      soundEngine.playChessSnap(false);
      soundEngine.playChessSnap(true, 0.2);
      soundEngine.playDrawerChime();
      soundEngine.playDrawerClose();
      soundEngine.playConfirmPulse();
    }).not.toThrow();
  });

  it("renders bottom-left SFX On/Off dock button and syncs with the M keyboard shortcut", () => {
    render(
      <MotionProvider entered terrainReady>
        <Effects />
      </MotionProvider>,
    );

    expect(screen.queryByRole("button", { name: /ambient music/i })).toBeNull();

    const sfxBtn = screen.getByRole("button", { name: /mute cursor sound effects/i });
    expect(sfxBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(sfxBtn);
    expect(screen.getByRole("button", { name: /enable cursor sound effects/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    // Pressing M toggles SFX back on
    fireEvent.keyDown(window, { key: "m" });
    expect(screen.getByRole("button", { name: /mute cursor sound effects/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("never triggers hover SFX on pointerover/mouseEnter and plays click/tab SFX only on pointerdown", () => {
    const hoverSpy = vi.spyOn(soundEngine, "playHoverTick");
    const confirmSpy = vi.spyOn(soundEngine, "playConfirmPulse");
    const switchSpy = vi.spyOn(soundEngine, "playMechanicalSwitch");

    render(
      <MotionProvider entered terrainReady>
        <Effects />
        <p data-testid="plain-text">Plain non-interactive paragraph</p>
        <button type="button">Primary CTA</button>
        <a href="https://github.com/IceyVibes/clauseguard">View GitHub</a>
        <button type="button" role="tab">
          Generic Tab
        </button>
      </MotionProvider>,
    );

    const plain = screen.getByTestId("plain-text");
    const btn = screen.getByRole("button", { name: "Primary CTA" });
    const link = screen.getByRole("link", { name: "View GitHub" });
    const tab = screen.getByRole("tab", { name: "Generic Tab" });

    // Non-interactive element produces no audio
    fireEvent.pointerOver(plain, { pointerType: "mouse", clientX: 10 });
    fireEvent.pointerDown(plain, { pointerType: "mouse", clientX: 10 });
    expect(hoverSpy).not.toHaveBeenCalled();
    expect(confirmSpy).not.toHaveBeenCalled();

    // Hovering interactive elements NEVER plays sound effects
    fireEvent.pointerOver(btn, { pointerType: "mouse", clientX: 100 });
    fireEvent.mouseEnter(btn);
    fireEvent.pointerOver(link, { pointerType: "mouse", clientX: 200 });
    fireEvent.pointerOver(tab, { pointerType: "mouse", clientX: 240 });
    expect(hoverSpy).not.toHaveBeenCalled();

    // Clicking interactive elements plays confirm pulse or mechanical switch
    fireEvent.pointerDown(btn, { pointerType: "mouse", clientX: 100 });
    expect(confirmSpy).toHaveBeenCalledTimes(1);

    fireEvent.pointerDown(link, { pointerType: "mouse", clientX: 200 });
    expect(confirmSpy).toHaveBeenCalledTimes(2);

    fireEvent.pointerDown(tab, { pointerType: "mouse", clientX: 240 });
    expect(switchSpy).toHaveBeenCalledTimes(1);
  });

  it("wires bespoke soundEngine hooks into Section 02, 04, 06 tabs and Section 08 Prologue modal", async () => {
    const switchSpy = vi.spyOn(soundEngine, "playMechanicalSwitch");
    const openChimeSpy = vi.spyOn(soundEngine, "playDrawerChime");
    const closeChimeSpy = vi.spyOn(soundEngine, "playDrawerClose");

    render(
      <>
        <ProjectShowcase />
        <Olympiads />
        <Leadership />
        <Projects />
      </>,
    );

    // Section 02 Featured Work tab switch
    fireEvent.click(screen.getByRole("tab", { name: "Chess.com Club Software" }));
    expect(switchSpy).toHaveBeenCalledTimes(1);

    // Section 04 Olympiad grade filter switch
    fireEvent.click(screen.getByRole("tab", { name: /Grade 7/i }));
    expect(switchSpy).toHaveBeenCalledTimes(2);

    // Section 06 Leadership Next Face switch
    fireEvent.click(screen.getByRole("button", { name: /Next Face/i }));
    expect(switchSpy).toHaveBeenCalledTimes(3);

    // Section 08 Prologue modal unfold & close chimes
    fireEvent.click(screen.getByRole("button", { name: /Read Prologue/i }));
    expect(openChimeSpy).toHaveBeenCalledTimes(1);

    const dialog = await screen.findByRole("dialog", {}, { timeout: 5000 });
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(closeChimeSpy).toHaveBeenCalledTimes(1);
  });

  it("completes Typewriter text cleanly across StrictMode and active true -> false -> true transitions", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <StrictMode>
        <Typewriter text="Hello world." active={true} speed={10} delay={10} />
      </StrictMode>,
    );

    rerender(
      <StrictMode>
        <Typewriter text="Hello world." active={false} speed={10} delay={10} />
      </StrictMode>,
    );
    rerender(
      <StrictMode>
        <Typewriter text="Hello world." active={true} speed={10} delay={10} />
      </StrictMode>,
    );

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    const overlay = container.querySelector(".absolute.inset-0");
    expect(overlay?.textContent).toBe("Hello world.");
    vi.useRealTimers();
  });
});
