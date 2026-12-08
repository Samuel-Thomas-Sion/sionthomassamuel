<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Portfolio content (achievements, stats, projects, links) lives in `src/data/portfolio.ts`; components only render it. Why: keeps facts editable in one place and accurate.
- Social and repo links render only when a real URL is set; never add placeholder URLs. Why: the owner asked for no invented links.
- Motion uses CSS transitions/keyframes for UI and React Three Fiber for WebGL; respect reduced motion and pause offscreen/hidden rendering. Why: cinematic depth without making navigation depend on graphics.
- Production branding uses the original asset in `src/data/branding.ts` through `BrandMark`; legacy concept SVGs are not production marks. Why: all portfolio touchpoints preserve the supplied logo without geometric reinterpretation.
- The initial Preloader runs a six-second cinematic sequence from hydration, independent of asset readiness, with Skip and a static reduced-motion fallback; anchor navigation never replays it. Why: the owner selected a complete six-second intro.

- 3D modules live in components/experience; lazy-load WebGL behind ClientOnly and preserve the SSR portfolio and original BrandMark fallback. Why: graphics failures must never hide content.
- Monogram contours are traced from the official asset, never hand-designed; scene colors resolve global semantic tokens on the client. Why: the 3D treatment preserves the supplied identity.
- Each WebGL surface signals data-scene-ready on its first drawn frame; animation state stays in refs, with bounded DPR and no external HDR fetches. Why: predictable verification and a mobile-safe graphics budget.
- Defer WebGL mounting until the intro completes; share pause/reduced-motion state through MotionProvider and use a static logo for reduced motion. Why: GPU startup cannot extend the timed intro or block reading.
- Sample graphics load over sustained intervals before changing DPR; expose data-graphics, data-rotation and data-shock only in development. Why: real-device measurements and repeatable interaction verification without per-frame React updates.
- Never add 3D orbital astrolabes, spinning circular ring gadgets, or floating circular medal widgets onto headers or section stages. Why: the owner explicitly banned them to keep headers and sections clean and editorial.

