# Where things live

Every value has one home. If you need to change something, this file tells you where to look. If you add something, put it where this file says, so the next person finds it in the same place.

## The rule

1. **If Webflow can express it, it goes in Webflow.** The Designer should show what the live site shows.
2. **The repo only adds what Webflow can't do:** state, motion, and behavior.
3. **Never set the same property in two places.** If the repo needs to change a Webflow value in a state (open, scrolled, hovered, dark), the resting value stays in Webflow and the repo only writes the state value.

## Quick lookup

| I want to change... | Look in |
|---|---|
| A color, type size, font, spacing or radius token | Baunfire Toolkit app (Apps panel > Project > Edit design values) |
| Body or h1-h6 defaults | Baunfire Toolkit app (writes the Toolkit block in Global Styles, second embed) |
| Root font scaling (16px to 1440, up to 21.33px at 1920) | Global Styles component, below the Toolkit end line |
| How something looks only in the Designer (Edit mode outlines, labels) | Global Styles component, first embed, scoped to `.wf-design-mode` |
| The size, spacing, color or layout of one element, including breakpoints | Webflow Style panel, on its class |
| A fluid size that isn't a token (anything that differs between Figma desktop and mobile) | Webflow Style panel: one `clamp()` from 393 to 1440 on the base class, no breakpoint override (formula in `CLAUDE.md` > How Rich wants the work done) |
| Text, links, images, which items exist | Component props, component instances or the CMS |
| Markup and structure | Webflow components |
| Page skeleton (transition cover, header, Barba container, footer) | Duplicate an existing page; see `components.md` > Page transitions |
| Dark theme colors (what the Theme variables become on dark sections, and the header's dark resting look) | Global Styles component, second embed, below the Toolkit end line |
| Background gradient colors, size, mask | Webflow classes on the Background Gradients component; which one shows is repo CSS (`gradients.css`) |
| Hover, open/closed, scrolled, dark-nav and other state styles | Repo CSS: `assets/css/theme/*.css` or `assets/css/blocks/<block>.css` |
| Transitions, keyframes, eases | Repo CSS (eases are `--ease-*` in `global.css`) |
| Behavior of one section | Repo JS: `assets/js/blocks/<block>.js` (`defineBlock('section.<name>')`) |
| Site-wide behavior on every page (logo hover, current year, reveals, parallax) | Repo JS: `assets/js/site/` (`animation.js` for motion, `global.js` for utilities and page-level setup) |
| A function several blocks call (carousel setup, split text, scroll-to) | Repo JS: `assets/js/helpers/<name>.js`, imported by the blocks |
| Styles for a shared partial used by several sections (Reel) | Repo CSS: `assets/css/theme/<name>.css`, imported in `tailwind.css`. `assets/css/blocks/` is only for one section's block |

## Webflow

- **Variables:** edited through the Baunfire Toolkit only, never by hand in the Variables panel. The Toolkit writes the fluid `clamp()` values.
- **Classes:** resting styles for every element at every breakpoint. Fluid values that aren't tokens are typed straight into the Style panel (the Designer accepts `clamp()` and `calc()`). The Webflow MCP can't write these, so a developer types them.
- **Global Styles component:** Toolkit output, root scaling and Designer-only CSS. Nothing else.
- **Designer layouts embed (first Global Styles embed):** Webflow only saves an embed's code whole, so re-read it right before every edit and change only your own lines. Rich hand-tunes the spacer stripes (`.g-spacer` `repeating-linear-gradient`); keep his values exactly as they are (Rich, Nov 20 2026, after an edit overwrote them). His version, in the Toolkit block: `background: repeating-linear-gradient(45deg, rgb(145 145 145 / 12%) 0 2px, transparent 2px 8px); box-shadow: none; outline: 1px dashed #ababab !important; margin: 0.5px 0;`. A Toolkit Apply / Rewrite all styles replaces that block, so reapply these values after one.
- **Spacer arrows (second Global Styles embed, Designer only):** every Section spacer shows the CTA arrow in a white square in its middle, pointing away from the block that owns it, the way the spacing comes from (Top spacer up, Bottom spacer down). A spacer with no arrow is None. Hovering a spacer shows its Spacer variant name next to the arrow. The arrows are CSS images in `--icon-arrow-down` and `--icon-arrow-up` (the CTA button SVG as a data URI), so any Designer-only rule can reuse them with `background-image: var(--icon-arrow-down)`. The hover names come from the `w-variant-<id>` class, so a new Spacer variant needs one more `--spacer-label` line; without it the name reads 3xl (the base). Kept separate from the first embed so Rich's stripe values are never rewritten (Rich, Dec 9 2026).
- **Empty elements in the Designer:** Webflow adds `.wf-empty` (placeholder padding and min size) to elements with no children. Intentionally empty ones, like the burger bars, need a reset in the Designer-only CSS (`.wf-design-mode .g-header-burger-bar { padding: 0; min-width: 0; min-height: 0; }`).
- **Components and props:** all markup. JS doesn't inject structure.

## Repo

- **CSS:** what a class can't hold: selectors on `data-*` states, `:has()`, `::before`/`::after`, transitions, transforms for motion, keyframes, and hover rules limited to `(hover: hover)`.
- **JS:** behavior. It sets `data-*` attributes; the CSS reacts to them.
- No static sizes, colors or spacing that the Style panel could hold.

## Examples

- Mobile menu contact titles, emails, address and phone: fluid `clamp()` on `.g-header-contact-title`, `.g-header-contact-link` and `.g-header-contact-address` in the Style panel at the medium breakpoint.
- Mobile menu tile wipe and overlay fade: `header.css`, because they react to `data-navigation-status`.
- Button hover arrows: `hovers.css`. Button colors and padding: Webflow (Button component variants).

## Header mobile menu, moved to Webflow

The mobile tile background layers (sand band, sand fade, lavender fade), the dot's size, position and hidden resting state (`opacity: 0`), the link's `position: relative` that anchors the dot, the burger bars' resting offsets (`transform` on `.g-header-burger-bar`, second bar via `nth-child(even)`), and the panel's black text are on the Webflow classes (`.g-header-tile`, `.g-header-dot`, `.g-header-link`, `.g-header-panel`, medium breakpoint where it applies). `header.css` keeps only their transitions, clip-path and transforms.

The tile gradients use hex/rgba, not the sand variable: the Webflow MCP turns a gradient that contains `var()` into a single variable binding. If brand/sand changes, update the gradient colors on `.g-header-tile` too.
