# Acadry — Agent Instructions

## Studio UI override (applies to everything under the Studio dashboard)

Precedence for Studio: DESIGN.md > this file (and opencode.json for shadcn construction) > skills. Where a rule below or in DESIGN.md contradicts a generic rule elsewhere in this file, the Studio rule wins. This supersedes any earlier line claiming this file always wins for product UI. The generic rules still apply to marketing/public surfaces.

- Depth and colour: no shadows (layered or otherwise), no gradients, no glow/blur, no hue-tinted borders or text, no semi-transparent borders. Borders are 1px low-contrast tokens. Semantic tokens only; strict monochrome plus the single existing accent.
- Radius: one radius token for content containers; controls reuse the aside's radius. No nested/concentric radius scale.
- Motion: fixed at 150ms ease-out, colour/opacity only. No transform animation (including SVG), no easing variations, no autoplaying video or loops. Honour prefers-reduced-motion.
- Spacing: only the scale in DESIGN.md. No ±1px optical offsets.
- Contrast: 4.5:1 minimum for text (APCA is not required in Studio).
- Hit targets: 32px minimum, 40px for primary actions. This overrides the ≥24px rule and the vague "generous targets" rule.
- Controls: shadcn primitives are the default, including Select (no native select). Native elements only where no shadcn equivalent exists.
- Help: icon-only buttons always get a Tooltip + aria-label; explanatory text stays inline.
- Copy: use the … character, never "...". Sentence case; ALL CAPS only for the aside's existing section-label style.
- Verification: screenshots at 1440x900, 1280x720 and 390x844 (ultra-wide check optional).
- Charts: not covered here; decide separately per chart.

Skills in Studio: default is NO skill. Exceptions, only when the task prompt names them explicitly: minimalist-ui and redesign-existing-projects. full-output-enforcement only if output is being truncated. design-taste-frontend is not loaded in Studio. Never load brandkit, imagegen-frontend-web, imagegen-frontend-mobile or image-to-code. Ignore any skill guidance about hero sections, GSAP/scroll animation, spring motion, serif display fonts, Awwwards-style layouts and bento grids.

## Package manager

This project uses **pnpm exclusively**. Never use npm or yarn —
`pnpm install`, `pnpm add`, `pnpm dlx`, etc. If a command would
normally use npm, use the pnpm equivalent.

## Before creating or modifying ANY file

1. Check if a file for this purpose already exists — search the
   relevant directory, don't assume it doesn't exist.
2. If it exists, view it fully and extend/modify it. Never create
   a duplicate or parallel file.
3. If it's genuinely new, find the correct existing folder for it
   based on the patterns below — do not drop new files at the top
   level of /components, /lib, or /app just because that's the
   default. Look at how similar existing files are nested and match
   that depth and grouping.

## Folder structure

- `app/(dashboard)/studio/[courseId]/...` — studio/course management routes
- `components/course-content/` — anything related to curriculum/lesson editing UI
- `components/course-content/video/` — video-lesson-specific components
- `lib/course-content/` — non-UI logic for course content (uploads, processing)
- `stores/` — Zustand stores, one file per domain
- (list your real structure here — the more accurate this is, the
  less the agent has to guess)

## Naming conventions

- No generic names: not `videoUpload.ts`, `uploadStore.ts`, `Toast.tsx`
- Prefix with domain + specific purpose: `courseLessonVideoUpload.ts`,
  `courseLessonUploadStore.ts`, `CourseLessonUploadToaster.tsx`
- Components: PascalCase, domain-prefixed
- Hooks: `useCourseLessonX`
- Stores: `use[Domain]Store`

## Design system

- shadcn/ui primitives only, no raw HTML form elements where a shadcn
  equivalent exists
- Monochrome palette, semantic tokens only, no hardcoded hex
- Sentence case everywhere, font-weight 400/500 only

## Workflow expectations

- For any task touching 3+ files, first output a plan: which files
  you'll create vs. modify, and why. Wait for confirmation before
  writing code, unless I've said "just go" or "no need to confirm."
- When modifying an existing file, show a diff-style summary of the
  change, don't just say "updated."

Concise rules for building accessible, fast, delightful UIs. Use MUST/SHOULD/NEVER to guide decisions.

## Interactions

### Keyboard

- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- MUST: Visible, unobscured focus rings (`:focus-visible`; group with `:focus-within`); sticky/fixed elements never cover focus
- MUST: Manage focus (trap, move, return) per APG patterns
- NEVER: `outline: none` without visible focus replacement

### Targets & Input

- MUST: Hit target ≥24px (mobile ≥44px); if visual <24px, expand hit area
- MUST: Mobile `<input>` font-size ≥16px to prevent iOS zoom
- NEVER: Disable browser zoom (`user-scalable=no`, `maximum-scale=1`)
- MUST: `touch-action: manipulation` to prevent double-tap zoom
- SHOULD: Set `-webkit-tap-highlight-color` to match design

### Forms

- MUST: Hydration-safe inputs (no lost focus/value)
- NEVER: Block paste in `<input>`/`<textarea>`
- MUST: Loading buttons show spinner and keep original label
- MUST: Enter submits focused input; in `<textarea>`, ⌘/Ctrl+Enter submits
- MUST: Keep submit enabled until request starts; then disable with spinner
- MUST: Accept free text, validate after—don't block typing
- MUST: Allow incomplete form submission to surface validation
- MUST: Errors inline next to fields; on submit, focus first error
- MUST: `autocomplete` + meaningful `name`; correct `type` and `inputmode`
- SHOULD: Disable spellcheck for emails/codes/usernames
- SHOULD: Placeholders end with `…` and show example pattern
- MUST: Warn on unsaved changes before navigation
- MUST: Compatible with password managers & 2FA; allow pasting codes
- MUST: Trim values to handle text expansion trailing spaces
- MUST: No dead zones on checkboxes/radios; label+control share one hit target

### State & Navigation

- MUST: URL reflects state (deep-link filters/tabs/pagination/expanded panels)
- MUST: Back/Forward restores scroll position
- MUST: Links use `<a>`/`<Link>` for navigation (support Cmd/Ctrl/middle-click)
- NEVER: Use `<div onClick>` for navigation

### Feedback

- SHOULD: Optimistic UI; reconcile on response; on failure rollback or offer Undo
- MUST: Confirm destructive actions or provide Undo window
- MUST: Use polite `aria-live` for toasts/inline validation
- SHOULD: Ellipsis (`…`) for options opening follow-ups ("Rename…") and loading states ("Loading…")

### Touch & Drag

- MUST: Generous targets, clear affordances; avoid finicky interactions
- MUST: Delay first tooltip; subsequent peers instant
- MUST: `overscroll-behavior: contain` in modals/drawers
- MUST: During drag, disable text selection and set `inert` on dragged elements
- MUST: Drag/swipe/pinch/path gestures have a tap/click and keyboard alternative unless essential
- MUST: If it looks clickable, it must be clickable

### Autofocus

- SHOULD: Autofocus on desktop with single primary input; rarely on mobile

## Animation

- MUST: Honor `prefers-reduced-motion` (provide reduced variant or disable)
- SHOULD: Prefer CSS > Web Animations API > JS libraries
- MUST: Animate compositor-friendly props (`transform`, `opacity`) only
- NEVER: Animate layout props (`top`, `left`, `width`, `height`)
- NEVER: `transition: all`—list properties explicitly
- SHOULD: Animate only to clarify cause/effect or add deliberate delight
- SHOULD: Choose easing to match the change (size/distance/trigger)
- MUST: Animations interruptible and input-driven; autoplay only for muted, non-essential loops
- MUST: Autoplay motion >5s alongside other content has pause, stop, or hide controls
- MUST: Correct `transform-origin` (motion starts where it "physically" should)
- MUST: SVG transforms on `<g>` wrapper with `transform-box: fill-box`

## Layout

- SHOULD: Optical alignment; adjust ±1px when perception beats geometry
- MUST: Deliberate alignment to grid/baseline/edges—no accidental placement
- SHOULD: Balance icon/text lockups (weight/size/spacing/color)
- MUST: Verify mobile, laptop, ultra-wide (simulate ultra-wide at 50% zoom)
- MUST: Respect safe areas (`env(safe-area-inset-*)`)
- MUST: Avoid unwanted scrollbars; fix overflows
- SHOULD: Flex/grid over JS measurement for layout

## Content & Accessibility

- SHOULD: Inline help first; tooltips last resort
- MUST: Skeletons mirror final content to avoid layout shift
- MUST: `<title>` matches current context
- MUST: No dead ends; always offer next step/recovery
- MUST: Design empty/sparse/dense/error states
- SHOULD: Curly quotes (“ ”); avoid widows/orphans (`text-wrap: balance`)
- MUST: `font-variant-numeric: tabular-nums` for number comparisons
- MUST: Redundant status cues (not color-only); icons have text labels
- MUST: Accessible names exist even when visuals omit labels
- MUST: Use `…` character (not `...`)
- MUST: `scroll-margin-top` on headings; "Skip to content" link; hierarchical `<h1>`–`<h6>`
- MUST: Resilient to user-generated content (short/avg/very long)
- MUST: Locale-aware dates/times/numbers (`Intl.DateTimeFormat`, `Intl.NumberFormat`)
- SHOULD: `translate="no"` on brand names, code tokens, & identifiers to prevent garbled auto-translation
- MUST: Accurate `aria-label`; decorative elements `aria-hidden`
- MUST: Icon-only buttons have descriptive `aria-label`
- MUST: Prefer native semantics (`button`, `a`, `label`, `table`) before ARIA
- MUST: Media has captions/transcripts/descriptions as applicable; controls are keyboard-operable; decorative media hidden from assistive tech
- MUST: Non-breaking spaces: `10&nbsp;MB`, `⌘&nbsp;K`, brand names

## Content Handling

- MUST: Text containers handle long content (`truncate`, `line-clamp-*`, `break-words`)
- MUST: Flex children need `min-w-0` to allow truncation
- MUST: Handle empty states—no broken UI for empty strings/arrays

## Performance

- SHOULD: Test iOS Low Power Mode and macOS Safari
- MUST: Measure reliably (disable extensions that skew runtime)
- MUST: Track and minimize re-renders (React DevTools/React Scan)
- MUST: Profile with CPU/network throttling
- MUST: Batch layout reads/writes; avoid reflows/repaints
- MUST: Mutations (`POST`/`PATCH`/`DELETE`) target <500ms
- SHOULD: Prefer uncontrolled inputs; controlled inputs cheap per keystroke
- MUST: Virtualize large lists (>50 items)
- MUST: Preload above-fold images; lazy-load the rest
- MUST: Prevent CLS (explicit image dimensions)
- SHOULD: `<link rel="preconnect">` for CDN domains
- SHOULD: Critical fonts: `<link rel="preload" as="font">` with `font-display: swap`
- SHOULD: `<video autoplay muted loop playsinline>` over animated GIF; provide still/reduced-motion alternative
- SHOULD: Short non-essential loops include a Safari H.264 MP4 `<picture>` source, `prefers-reduced-motion` media condition, and still fallback

## Dark Mode & Theming

- MUST: `color-scheme: dark` on `<html>` for dark themes
- SHOULD: `<meta name="theme-color">` matches page background
- MUST: Native `<select>`: explicit `background-color` and `color` (Windows fix)

## Hydration

- MUST: Inputs with `value` need `onChange` (or use `defaultValue`)
- SHOULD: Guard date/time rendering against hydration mismatch

## Design

- SHOULD: Layered shadows (ambient + direct)
- SHOULD: Crisp edges via semi-transparent borders + shadows
- SHOULD: Nested radii: child ≤ parent; concentric
- SHOULD: Hue consistency: tint borders/shadows/text toward bg hue
- MUST: Accessible charts (color-blind-friendly palettes)
- MUST: Meet contrast—prefer [APCA](https://apcacontrast.com/) over WCAG 2
- MUST: Increase contrast on `:hover`/`:active`/`:focus`
- SHOULD: Match browser UI to bg
- SHOULD: Avoid dark color gradient banding (use background images when needed)

## Design workflow & skill routing

For any task that creates or materially changes UI:

1. **Pick the surface first:**
   - **Product UI** (studio, dashboards, lesson editors, in-app
     screens): no skill by default — follow the rules in this file
     plus the `opencode.json` component-construction instructions.
     Load `minimalist-ui` only for greenfield visual-direction
     questions the rules here don't cover.
   - **Marketing / landing pages** (SaaS landing, pricing, academy
     promo): load `design-taste-frontend`. Its landing-page rules
     (hero discipline, layout families, palette bans) apply to
     these surfaces.
   - **Redesign of an existing page/screen**: load
     `redesign-existing-projects` first (audit), then apply the
     surface's rules above.
2. **Precedence when rules conflict:**
   - This file always wins for product UI.
   - For marketing pages, the loaded skill wins on layout, motion,
     and typography _choices_; this file's accessibility, content,
     and performance sections still apply.
   - `opencode.json` instructions govern shadcn component
     construction only; where they contradict this file (e.g.
     `font-semibold` titles vs 400/500-only), this file wins.
3. **Load one skill at a time.** Taste skills have conflicting font,
   icon, and motion opinions — never load two together.
4. **Never load:** `design-taste-frontend-v1` (legacy),
   `gpt-taste`, `high-end-visual-design`, `stitch-design-taste`
   (redundant taste rules); `brandkit`, `imagegen-frontend-web`,
   `imagegen-frontend-mobile`, `image-to-code` (require an
   image-generation tool that is not available here).
   `full-output-enforcement` is not a design skill — load it only
   when codegen is being truncated.
5. Inspect existing components before creating new ones.
6. Preserve established spacing, typography, radius, and interaction patterns.
7. Do not introduce a new visual pattern when an existing component/pattern can be reused.
