# SEED 2146 — The Last Living Archive

Persistent context for all phases. Keep updated.

## Vision

A cinematic, archival interactive experience presenting a preserved botanical specimen
from a future where most plant life is extinct. The tone is scientific, restrained, and
reverent — a living vault, not a game.

## Final Experience Goal

Visitors awaken a preserved seed, explore extinct botanical memories, generate an
organism, control its growth, and preserve it in a living archive. Delivered as a
narrative sequence of chapters.

## Technology Stack

- Vite + strict TypeScript
- Three.js with custom GLSL ShaderMaterial (no post-processing yet)
- GSAP + ScrollTrigger (motion / future scroll narrative)
- Lenis (smooth scroll, disabled under reduced motion)
- Native Web Audio API (gesture-gated ambient, no autoplay)
- localStorage (versioned persistence)
- Modular CSS (tokens, reset, base, layout, interface, responsive, accessibility)
- No frameworks, no CDN, no runtime-loaded fonts, no external assets

## Architecture

Single `Experience` instance coordinates all systems via a typed `EventBus` and
`AppState`. Lifecycle: `init → start → update → resize → pause → resume → destroy`.

- `app/` — Experience (orchestrator), AppState (typed store), EventBus (typed pub/sub)
- `core/` — Renderer (one WebGLRenderer + camera), AnimationManager (single rAF loop),
  PerformanceManager (capability detection + quality tiers), PersistenceManager
  (versioned localStorage), ScrollManager (Lenis + ScrollTrigger), VisibilityManager
- `scenes/` — BaseScene, SceneManager, DormantSeedScene (procedural shader seed)
- `chapters/` — ChapterController + chapterConfig (8 chapters; only Prologue active)
- `shaders/seed/` — seed.vert.glsl, seed.frag.glsl
- `audio/` — AudioManager (gesture-gated drone)
- `ui/` — InterfaceController, LoadingScreen, SettingsPanel, WebGLFallback
- `data/` — content.ts (specimen + loader copy)
- `utils/` — seededRandom, math
- `types/` — shared interfaces + typed event map

Single resize pipeline (rAF-throttled), single visibility pipeline, single tick event.
All Three.js geometries/materials disposed on destroy; all listeners removed.

## Chapters

0 Prologue (active) · 1 Awakening · 2 Archive · 3 Anatomy · 4 Cultivation · 5 Growth ·
6 Living Vault · 7 Epilogue. Defined in `chapters/chapterConfig.ts`; inactive chapters
are gated in ChapterController.

## Visual & Motion Direction

Near-monochromatic archival environment: void black, graphite, bone white, with sparing
oxidized-green / amber / violet / bioluminescent-cyan accents. Organic asymmetry,
slow surface movement, sparse particles, subtle noise, fine scientific rules,
coordinates, specimen identifiers, monospaced metadata, strong negative space.
No SaaS gradients, glassmorphism, HUD styling, or decorative-only effects.
Motion is slow and deliberate; reduced-motion strips animation and smooth scroll.

## Accessibility Rules

Semantic HTML, screen-reader specimen summary, visible keyboard focus, 44px targets,
Escape closes settings and restores focus, no hover-only info, no autoplay, reduced-motion
option persisted, and an accessible SVG fallback when WebGL is unavailable.

## Performance Constraints

Three quality tiers (High / Balanced / Lite) drive DPR, particle count, and seed
tessellation. DPR capped; reduced DPR + particles on touch. No per-frame DOM queries or
geometry creation. Paused when tab hidden.

## Important Decisions

- One authored dormant seed via IcosahedronGeometry + custom ShaderMaterial (simplex
  displacement), deliberately asymmetric so it never reads as a sphere/orb.
- Audio only after explicit user gesture; suspended when hidden.
- Persistence is versioned; schema bump resets to defaults.

## Phase 1 Implementation

Technical foundation + polished full-screen Prologue: procedural dormant seed, sparse
particles, film grain, archival frame, specimen metadata, restrained loading sequence,
sound/settings/quality controls, dormant-state message, WebGL fallback.

## Current Working State

Phase 1 complete and ready for local validation. Only Prologue chapter is active.

## Known Limitations

- No post-processing (intentional this phase).
- Scroll narrative scaffolded but unused (single-screen Prologue).
- Chapters 1–7 are configuration-only.

## Next Phase Objective

Phase 2 — Hold-to-Awaken Experience: a press-and-hold interaction that transitions the
dormant seed toward awakening, feeding energy into the seed shader uniforms. Not yet
implemented.

## Change Log

- v1 (Phase 1): Project foundation, lifecycle, typed state/events, renderer + loop,
  scene/chapter systems, quality tiers, persistence, gesture-gated audio, accessibility,
  WebGL fallback, and the Prologue screen.
