# Project memory

## Product intent & audience

- Personal portfolio/showcase site with heavy 3D presentation, aimed at Awwwards-level polish.
- Content is factual and must not be altered misleadingly: copy, numbers, achievements, links, and sections are treated as fixed truth; only presentation may change.
- User keeps pushing for "best website ever seen" Awwwards-level ambition, now extending to sound design, custom cursor, and animation quality.

## Brand personality & voice

- Luxurious, cinematic, high-craft. Champagne-gold on dark ("obsidian") palette.
- Confident but restrained; polish over flash. Audio, where present, is quiet and elegant, never noisy.

## Visual design & UX direction

- Tech: Vite + React, React Three Fiber / three.js with existing `World`, `Constellation`, `ChessBoard`, `LeadershipCube` components.
- 3D scene: champagne-gold particle atmosphere, obsidian prisms, 3D monogram, gold chess king, medals.
- Post-processing pipeline (BackgroundComposer): UnrealBloom for gold glow halos, vignette, fine animated film grain (prevents OLED banding), filmic tone; MSAA render targets to keep edges sharp.
- Gold materials use emissive warmth so metals feed the bloom pass convincingly.
- Scroll-linked camera dive (implemented): camera travels ~24 units deeper into the particle corridor on scroll, with gentle bank (roll/yaw), speed-reactive lens widening (FOV opens during fast scroll, settles after), and prism fade math tracking the moving camera for clean close flybys.
- Custom cursor: already elite — magnetic reticle, contextual labels (PLAY/DRAG/OPEN), decaying gold ribbon trail, spring tilt on cards. Sound chimes now wired into it so cursor/sound/motion feel like one system.
- Sound design: fully synthesized, zero-asset audio engine (hover glass chimes, click "thock", scroll ambience, three-note section-reveal motif). Sound toggle bottom-left, **off by default** (visitor opt-in). Reduced-motion and touch-device aware.
- Text animation: `SectionHeading` uses word-by-word cinematic reveal via `WordRise` (mask rise, staggered, triggered by `.section-heading.is-in .word-rise-word`). Stylized/italic-gold titles keep their existing reveal for now.
- Performance/accessibility: heavy effects scale down or disable on low-power/mobile; `prefers-reduced-motion` disables the pipeline; composer/audio fall back gracefully.
- Remaining direction: case-study-style intro animation for featured work.

## Decisions, constraints & rationale

- Award-push redesign explicitly allowed to change everything visually, with hard constraint: preserve all information/copy accuracy.
- Upgrade strategy: cinematic layering on top of existing 3D scene rather than rebuilding; content untouched.
- Audio must be synthesized (no asset files) and opt-in by default to respect uninvited-sound UX norms.
- Verification bar: build must pass and full test suite (40 tests) green before delivering; `@testing-library/dom` installed as peer dep.
- Note: a generated sound-engine file was once corrupted and rewritten cleanly from scratch — keep generated files simple.

## Open questions & assumptions

- Ambiguity to resolve: user said "without a ClauseGuard showcase" — assistant interpreted as "no new showcase" and kept existing content; user may actually want the ClauseGuard section removed. Awaiting confirmation before touching content.
- Assumed existing 3D components remain; full Awwwards push likely still wants intro animations (user not yet confirmed).
- Whether user wants a case-study-style intro animation for featured work is still unconfirmed.