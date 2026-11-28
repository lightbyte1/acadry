/**
 * The Figma "Gradients" style (violet → blue → red) as an SVG gradient.
 *
 * Render <BrandGradientDefs /> once on the page, then any chart line can use
 * `stroke={BRAND_GRADIENT_STROKE}`. Colors come from --color-1/2/3 in
 * globals.css, so there are no hardcoded hex values here.
 */
export const BRAND_GRADIENT_ID = "brand-gradient";
export const BRAND_GRADIENT_STROKE = `url(#${BRAND_GRADIENT_ID})`;

export function BrandGradientDefs() {
  return (
    <svg
      aria-hidden
      focusable="false"
      width="0"
      height="0"
      className="pointer-events-none absolute"
    >
      <defs>
        <linearGradient id={BRAND_GRADIENT_ID} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--color-1)" />
          <stop offset="50%" stopColor="var(--color-2)" />
          <stop offset="100%" stopColor="var(--color-3)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
