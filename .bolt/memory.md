# Project memory

## Product intent & audience

- Personal portfolio/showcase site ("ClauseGuard" is a featured case study) with heavy 3D presentation, aimed at Awwwards-level polish.
- Content is factual and must not be altered misleadingly: copy, numbers, achievements, links, and sections are treated as fixed truth; only presentation may change.

## Brand personality & voice

- Luxurious, cinematic, high-craft. Champagne-gold on dark ("obsidian") palette.
- Confident but restrained; polish over flash.

## Visual design & UX direction

- Tech: Vite + React, React Three Fiber / three.js with existing `World`, `Constellation`, `ChessBoard`, `LeadershipCube` components.
- 3D scene: champagne-gold particle atmosphere, obsidian prisms, 3D monogram, gold chess king, medals.
- Post-processing pipeline (BackgroundComposer): UnrealBloom for gold glow halos, vignette, fine animated film grain (prevents OLED banding), filmic tone; MSAA render targets to keep edges sharp.
- Gold materials use emissive warmth so metals feed the bloom pass convincingly.
- Performance/accessibility: heavy effects scale down or disable on low-power/mobile; `prefers-reduced-motion` disables the pipeline; composer falls back gracefully if unavailable.
- Direction to push further: scroll-linked camera diving through particle field between sections; case-study-style intro animation for ClauseGuard.

## Decisions, constraints & rationale

- Award-push redesign explicitly allowed to change everything visually, with hard constraint: preserve all information/copy accuracy.
- Upgrade strategy: cinematic layering (bloom/vignette/grain) on top of existing 3D scene rather than rebuilding; content untouched.
- Verification bar: build must pass and full test suite (40 tests) green before delivering; note `@testing-library/dom` needed installing as peer dep.

## Open questions & assumptions

- Assumed existing 3D components and content structure should remain; full Awwwards submission likely needs scroll-driven camera work and intro animations (user not yet confirmed).