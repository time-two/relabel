# DESIGN.md — Relabel Design Contract

## Skill Provenance
- **Skill Used**: `web-design-engineer` (`ConardLi/garden-skills`, `skills/web-design-engineer/SKILL.md`) paired with the single style recipe `references/style-recipes/dieter-rams-braun.md` ("Editorial / Minimalist — Dieter Rams / Braun").
- **Scope**: Applied strictly to browser-rendered visual surfaces (public landing site, before/after demo harness, extension side panel UI, on-page Set-of-Marks overlay, privacy/architecture explorer, and the 16:9 pitch deck). Not applied to the DOM scanner, Gemini proxy, or validation logic.

## Design Read & Five Dials
```yaml
Design Read:
  artifact: landing + interactive demo harness + extension side panel + 16:9 pitch deck
  audience: screen reader users (Maya), accessibility auditors/developers, hackathon judges
  visual-language: Dieter Rams / Braun industrial instrument minimalism
  mode: greenfield
  visual-variance: 5
  motion-intensity: 2
  information-density: 7
  asset-dependence: 4
  brand-fidelity: 8
```

## Four Positioning Answers
- **Narrative role**: Precision diagnostic & assistive instrument — clear, calm, honest, zero hype.
- **Viewing distance**: 1m desktop browser (1440px baseline for web surfaces) and 5–10m projector legibility for the 16:9 Pitch Deck.
- **Visual temperature**: Calm, authoritative, utilitarian warmth (paper `#F5F4F0` + ink `#191919` + signal orange).
- **Capacity check**: Disciplined 4px/8px grid with tabular specifications, generous structural whitespace, and single focal anchors per section.

## Declared Design System
- **Anchor / Recipe**: `dieter-rams-braun` (`references/style-recipes/dieter-rams-braun.md`)
- **Color Palette**:
  - Ground (Canvas): `#F5F4F0` (architectural paper)
  - Structural Surface: `#ECEAE4` (concrete secondary panel) and `#FFFFFF` (specimen frames)
  - Structural Hairline: `#D4D1CA` (1px borders, no drop shadows)
  - Ink Primary: `#191919` (16.2:1 contrast on `#F5F4F0`)
  - Ink Secondary: `#52524E` (7.1:1 contrast on `#F5F4F0`)
  - Accent (Interactive Text / Buttons): `#C2410C` (deep signal orange, 5.2:1 contrast with white text)
  - Accent (Non-Text UI / Focus / Bounding Boxes): `#E96A26` (Braun signal orange, >= 3.1:1 non-text contrast)
  - High-Risk Alert Surface / Ink: `#FEF2F2` / `#991B1B` (paired always with explicit `"Caution"` text + warning icon)
- **Typography**:
  - Display & UI: `DM Sans` (weights 400, 500, 600 — neo-grotesk precision)
  - Spec Tables, Selectors, Diffs & Numerals: `IBM Plex Mono` (`font-variant-numeric: tabular-nums`)
- **Spacing System**: 4px sub-grid (`4 / 8 / 16 / 24 / 32 / 64 / 96px`)
- **Border Radius**: Sharp instrument corners (`2px`–`4px` maximum)
- **Shadow Hierarchy**: None (`shadow-none`). Depth communicated exclusively through surface contrast and `1px` hairlines.
- **Motion Style**: Utilitarian state transitions (`100ms–160ms`, `cubic-bezier(0.16, 1, 0.3, 1)`), compositor properties only (`transform`, `opacity`), fully disabled under `prefers-reduced-motion: reduce`.

## Accessibility Conflict Resolutions (Relabel Spec Section 0.2 & Section 11)
Where the `dieter-rams-braun` recipe conflicted with WCAG 2.2 AA requirements, **accessibility won** and each resolution is documented below:
1. **Secondary Ink Contrast**: Braun's recipe lists `#A8A8A8` as industrial gray, which fails WCAG AA 4.5:1 for text on `#F5F4F0`. **Resolution**: Restricted `#A8A8A8` / `#D4D1CA` strictly to decorative hairline rules; promoted all secondary body/metadata text to `#52524E` (7.1:1 contrast ratio).
2. **Accent Button Text Contrast**: Pure Braun orange `#E96A26` on white yields ~3.1:1 contrast, insufficient for normal button/link text. **Resolution**: Used `#C2410C` (5.2:1 with `#FFFFFF`) for all text buttons and text links, reserving `#E96A26` strictly for 2px+ focus rings, Set-of-Marks boxes, and large graphic callouts.
3. **Typography Emphasis & Focus Visibility**: Added a 2px high-contrast focus-visible outline (`outline: 2px solid #191919; outline-offset: 2px`) across all interactive controls, minimum 40–44px touch/click target heights, and Windows Forced Colors (`forced-colors: active`) border preservation.
4. **No Color-Only Status Signaling**: Confidence bands (`High`, `Medium`, `Low`) and Risk levels (`Caution — High risk`) always render explicit text labels + semantic icons, never color dots alone.
5. **Overlay Non-Interference**: On-page Set-of-Marks bounding boxes use `pointer-events: none` and `aria-hidden="true"` so they never intercept clicks or clutter the screen reader tree.
