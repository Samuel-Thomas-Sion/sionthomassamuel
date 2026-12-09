import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AtmosphereLayers, resolveChapterMood } from "@/components/experience/AtmosphereLayers";
import { MotionProvider } from "@/components/experience/MotionProvider";

function mockRect(top: number, height = 700): DOMRect {
  return {
    top,
    bottom: top + height,
    left: 0,
    right: 1200,
    width: 1200,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

describe("chapter ambient lighting mood engine", () => {
  afterEach(() => {
    delete document.documentElement.dataset["chapterMood"];
    vi.restoreAllMocks();
  });

  it("maps chapters 01-08 to the four ambient lighting temperatures", () => {
    expect(resolveChapterMood("home")).toBe("champagne");
    expect(resolveChapterMood("about")).toBe("champagne");
    expect(resolveChapterMood("achievements")).toBe("platinum");
    expect(resolveChapterMood("olympiads")).toBe("platinum");
    expect(resolveChapterMood("chess")).toBe("bronze");
    expect(resolveChapterMood("leadership")).toBe("bronze");
    expect(resolveChapterMood("beyond")).toBe("copper");
    expect(resolveChapterMood("projects")).toBe("copper");
    expect(resolveChapterMood("unknown")).toBe("champagne");
  });

  it("shifts documentElement data-chapter-mood across chapters on scroll and cleans up on unmount", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const flushRaf = () => {
      while (rafCallbacks.length > 0) {
        const cb = rafCallbacks.shift();
        cb?.(performance.now());
      }
    };

    const tops: Record<string, number> = {
      home: 0,
      about: 750,
      achievements: 1500,
      olympiads: 2250,
      chess: 3000,
      leadership: 3750,
      beyond: 4500,
      projects: 5250,
    };

    const { unmount } = render(
      <MotionProvider>
        <AtmosphereLayers />
        {Object.keys(tops).map((id) => (
          <section key={id} id={id} />
        ))}
      </MotionProvider>,
    );

    Object.keys(tops).forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        vi.spyOn(el, "getBoundingClientRect").mockImplementation(() => mockRect(tops[id] ?? 0));
      }
    });

    // Initial state (Chapters 01-02): champagne
    expect(document.documentElement.dataset["chapterMood"]).toBe("champagne");

    // Scroll into Chapter 03 (Achievements): platinum
    tops["home"] = -1500;
    tops["about"] = -750;
    tops["achievements"] = 100;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(document.documentElement.dataset["chapterMood"]).toBe("platinum");

    // Scroll into Chapter 05 (Chess): bronze
    tops["achievements"] = -1500;
    tops["olympiads"] = -750;
    tops["chess"] = 120;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(document.documentElement.dataset["chapterMood"]).toBe("bronze");

    // Scroll into Chapter 08 (Future Projects): copper
    tops["chess"] = -2250;
    tops["leadership"] = -1500;
    tops["beyond"] = -750;
    tops["projects"] = 90;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      flushRaf();
    });
    expect(document.documentElement.dataset["chapterMood"]).toBe("copper");

    // Cleanup on unmount
    unmount();
    expect(document.documentElement.dataset["chapterMood"]).toBeUndefined();
  });
});
