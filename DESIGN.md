# DESIGN.md: Acadry Studio design rules (binding for every agent)

CONTEXT

- Studio is a product dashboard, not a marketing site. The right-hand aside of the lesson editor is the visual reference: match its calm, flatness and control style.

PRINCIPLES

- Restraint and clarity. Hierarchy comes from type size/weight, whitespace and hairlines, never from colour, shadow or decoration.
- One primary action per view. Everything else is secondary or ghost.

SPACING (4px base)

- Only 4/8/12/16/24/32/40/48/64. No arbitrary values (mt-[13px]).
- Related items 8-12px, groups 24px, sections 32-40px, page bottom padding 96px.
- All content in a column shares the same left and right edges.

TYPOGRAPHY

- Use the project's existing font. Do not add fonts.
- Scale: 12 / 13 / 14 / 16 / 20 / 24 / 28. Max 4 sizes on any page.
- Body 14-15px, line-height 1.5-1.6. Page title 24-28px, line-height 1.2, letter-spacing -0.02em.
- Weights 400 and 500 only. Sentence case. Labels 12-13px, weight 500.

COLOUR

- Semantic tokens only; zero hex/rgb/hsl. Strict monochrome plus the single existing accent.
- Destructive token only for errors and destructive actions. Muted text >= 4.5:1 contrast. Borders 1px, low contrast.

SHAPE AND DEPTH

- One radius token for content containers; controls reuse the radius the aside uses.
- No shadows, no gradients, no glow, no blur. Menus and popovers included.

CONTROLS

- shadcn primitives only; reuse existing components before creating new ones.
- Min hit target 32px (40px for primary). Icons 16px, one consistent stroke width.
- Every icon-only button: Tooltip + aria-label. Visible focus-visible ring everywhere.
- Motion: 150ms ease-out, colour/opacity only, honour prefers-reduced-motion.

LAYOUT

- Editor column max 720px, left-aligned text.
- Every async surface has a skeleton that matches its final geometry.

ANTI-SLOP

- No emoji, decorative icons or illustrations, cards inside cards, coloured badges (unless semantic), ALL CAPS (except the aside's existing section-label style), vague copy ("and more"), more than one primary button, or arbitrary spacing.

VERIFICATION

- After every visual change: screenshot at 1440x900, 1280x720 and 390x844 and compare against these rules before moving on.
