import { act, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("../styles.css?url", () => ({ default: "/src/styles.css" }));

import { routeTree } from "@/routeTree.gen";

describe("SSR hydration", () => {
  it("hydrates the home route in StrictMode without hydration errors even across different client years", async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;

    const errors: unknown[][] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => {
      errors.push(args);
    });

    try {
      const router = createRouter({
        routeTree,
        context: { queryClient: new QueryClient() },
        history: createMemoryHistory({ initialEntries: ["/"] }),
      });
      await router.load();

      const IndexComponent = router.routesById["/"]?.options.component;
      expect(IndexComponent).toBeDefined();
      if (!IndexComponent) return;

      // Render on "server" in one year and hydrate on "client" in another year
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-31T23:59:00Z"));
      const serverHtml = renderToString(<IndexComponent />);

      vi.setSystemTime(new Date("2027-01-01T00:01:00Z"));
      const container = document.createElement("div");
      container.innerHTML = serverHtml;
      document.body.appendChild(container);

      let root: ReturnType<typeof hydrateRoot> | undefined;
      await act(async () => {
        root = hydrateRoot(
          container,
          <StrictMode>
            <IndexComponent />
          </StrictMode>,
        );
      });

      await act(async () => {
        root?.unmount();
      });
      container.remove();

      expect(errors).toEqual([]);
    } finally {
      vi.useRealTimers();
      HTMLCanvasElement.prototype.getContext = origGetContext;
      spy.mockRestore();
    }
  });

  it("renders RootShell with suppressHydrationWarning on html and body", async () => {
    const { Route: RootRoute } = await import("@/routes/__root");
    const RootShell = (
      RootRoute.options as { shellComponent?: (props: { children: React.ReactNode }) => React.ReactElement }
    ).shellComponent;
    expect(RootShell).toBeDefined();
    if (!RootShell) return;

    const element = RootShell({ children: null }) as React.ReactElement<{
      suppressHydrationWarning?: boolean;
      children: React.ReactElement<{ suppressHydrationWarning?: boolean }>[];
    }>;
    expect(element.props.suppressHydrationWarning).toBe(true);
    const bodyElement = element.props.children[1];
    expect(bodyElement?.props.suppressHydrationWarning).toBe(true);
  });
});
