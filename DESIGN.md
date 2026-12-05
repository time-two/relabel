# DESIGN.md — Relabel Design Contract (Dark Violet Edition)

## Skill Provenance
- **Skill Used**: `web-design-engineer` (`ConardLi/garden-skills`, `skills/web-design-engineer/SKILL.md`) paired with the single style recipe `references/style-recipes/linear.md` ("Modern Tool / Builder SaaS — Linear").
- **Scope**: Applied strictly to browser-rendered visual surfaces (public landing site, before/after demo harness, extension side panel UI, on-page Set-of-Marks overlay, privacy/architecture explorer, and the 16:9 pitch deck + `.pptx` export).

## Design Read & Five Dials
```yaml
Design Read:
  artifact: landing + interactive demo harness + extension side panel + 16:9 pitch deck
  audience: screen reader users (Maya), accessibility auditors/developers, hackathon judges
  visual-language: Linear dark obsidian & precision violet developer-tool minimalism
  mode: overhaul
  visual-variance: 6
  motion-intensity: 5
  information-density: 7
  asset-dependence: 4
  brand-fidelity: 9
```

## Declared Design System
- **Anchor / Recipe**: `linear` (`references/style-recipes/linear.md`)
- **Color Palette**:
  - Ground (Canvas): `#08090A` (obsidian near-black)
  - Structural Surfaces: `#111216` (Surface 1), `#16171C` (Surface 2), `#1E1F25` (Surface 3 raised)
  - Hairline Borders: `rgba(255, 255, 255, 0.08)` default, `rgba(255, 255, 255, 0.16)` emphasized
  - Ink Primary: `#F7F8F8` (19.0:1 contrast on `#08090A`)
  - Ink Secondary: `#A1A6B2` (8.1:1 contrast on `#08090A` / 7.0:1 on `#16171C`)
  - Violet Accent (Primary Action Fill): `#6D28D9` / hover `#5B21B6` with `#FFFFFF` ink (7.3:1 contrast)
  - Violet Accent (Text / Focus / Highlights on Dark): `#A78BFA` (7.0:1 on `#08090A`)
  - Hero Ambient Wash: Controlled radial violet glow (< 8%–14% opacity) strictly in hero backdrop
- **Typography**:
  - Display & UI: `DM Sans` (weights 400, 500, 600, tight `-0.025em` display tracking, `+0.005em` body optical compensation)
  - Spec Tables, Selectors, Diffs & Numerals: `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)
- **Spacing System**: 4px grid (`4 / 8 / 12 / 16 / 24 / 40 / 64 / 96px`)
- **Border Radius**: Modest precision (`6px` controls, `10px` cards, `12px` large panels — never above `16px`)
- **Shadow Hierarchy**: Barely-there dark elevation (`0 1px 2px rgba(0,0,0,0.35)`), never colored neon shadows.
- **Motion Style**: Linear quint ease-out `[0.22, 1, 0.36, 1]` (`150ms` interactions, `320ms–450ms` layout reveals, compositor-only `transform`/`opacity`/`pathLength`), wrapped in `<MotionConfig reducedMotion="user">` with explicit Pause/Play toggle on looping Hero motion graphics (WCAG 2.2.2).

## Accessibility Conflict Resolutions (WCAG 2.2 AA)
1. **Muted Text Contrast**: Linear's `#6B7280` muted gray falls below 4.5:1 on `#16171C`. **Resolution**: Promoted all secondary/metadata copy to `#A1A6B2` (>= 7.0:1 contrast).
2. **Primary Button Contrast**: Standard `#5E6AD2` yields ~4.2:1 with white text. **Resolution**: Used `#6D28D9` (7.3:1 AAA contrast with `#FFFFFF`) for primary action buttons and `#A78BFA` (7.0:1) for violet labels/links on dark surfaces.
3. **Looping Motion Graphics Control**: Per WCAG 2.2.2 (Pause, Stop, Hide), the animated Hero Pipeline Visualizer includes an accessible Pause/Play button and automatically stops animation when `prefers-reduced-motion: reduce` is active.
4. **No Color-Only Status Signaling**: Risk and confidence states always combine explicit text labels + icons + hairline framing.
