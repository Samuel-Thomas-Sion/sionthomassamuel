import { describe, expect, it, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MotionProvider } from "@/components/experience/MotionProvider";
import { Effects } from "@/components/portfolio/Effects";
import { sound, type SoundState } from "@/lib/sound";

describe("Cursor & UI SFX engine", () => {
  beforeEach(() => {
    window.localStorage.clear();
    if (!sound.sfxEnabled) sound.toggleSfx();
  });

  it("toggles cursor SFX, persists preference, and notifies subscribers", () => {
    const snapshots: SoundState[] = [];
    const unsubscribe = sound.subscribe((state) => snapshots.push(state));

    expect(sound.sfxEnabled).toBe(true);
    expect(sound.enabled).toBe(true);

    expect(sound.toggleSfx()).toBe(false);
    expect(sound.sfxEnabled).toBe(false);
    expect(sound.enabled).toBe(false);
    expect(window.localStorage.getItem("sts-audio-sfx")).toBe("0");

    expect(sound.toggle()).toBe(true);
    expect(sound.sfxEnabled).toBe(true);
    expect(sound.enabled).toBe(true);
    expect(window.localStorage.getItem("sts-audio-sfx")).toBe("1");
    expect(snapshots.length).toBeGreaterThanOrEqual(2);

    unsubscribe();
  });

  it("safely no-ops all cursor SFX triggers in test mode without throwing", () => {
    expect(() => {
      sound.unlockFromGesture();
      sound.hover();
      sound.magneticSnap();
      sound.letter(3);
      sound.whoosh(2400);
      sound.click();
      sound.tab();
      sound.typeTick();
      sound.reveal();
      sound.scrollDetent(1);
      sound.scrollDetent(-1, -0.25);
      sound.chessMove(false);
      sound.chessMove(true, 0.2);
    }).not.toThrow();
  });

  it("renders a single SFX mute/unmute control with no ambient music button", () => {
    render(
      <MotionProvider entered terrainReady>
        <Effects />
      </MotionProvider>,
    );

    expect(screen.queryByRole("button", { name: /ambient music/i })).toBeNull();

    const sfxBtn = screen.getByRole("button", { name: /mute cursor sound effects/i });
    expect(sfxBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(sfxBtn);
    expect(screen.getByRole("button", { name: /enable cursor sound effects/i })).toHaveAttribute("aria-pressed", "false");
  });
});
