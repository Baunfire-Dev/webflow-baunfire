# Decisions

## Made

- Build on Baunfire V2 (`6aea3daf73f5ac165fba3052`). The previous Baunfire site is reference only.
- Work one step at a time, in the order in `rebuild-plan.md`.
- Color variables use brand names (brand/lavender, brand/sky, brand/lime, brand/sand, neutral/black, neutral/off-black, ...), not the toolkit's generic primary/secondary names.
- Spacing is fixed: the Figma px values apply on every screen size. Sections handle their own mobile spacing.
- Toolkit styles with no Figma match are removed: p-lg and the state colors (success, warning, error). h5 and h6 stay because the Baunfire Toolkit requires them.
- Design token values are edited through the Baunfire Toolkit app, not by hand in the Variables panel.
- Animations follow the old site's motion (same eases and durations, see `old-site-audit.md`).
- The V2 site loads the repo bundles from `https://webflow-baunfire.pages.dev` (site head: styles.css; footer: core.min.js, custom.min.js, deferred).

- Page transitions use Barba, like the old site (fade out 0.4s, fade in with reveals). Blocks must support cleanup between pages.
- The old Shift+G design grid overlay is dropped.
- Step 3 starts with the header, then scroll foundations, section themes, footer, gradients, cursor, page transitions, reveals.

## Fonts

Uploaded to Baunfire V2 (woff):

| Family | Weight | Style | Used by |
|---|---|---|---|
| Avantt | 600 | normal | H1-H3 |
| Avantt | 800 | normal | Display |
| Graphik | 400 | normal | Body, quotes, links, eyebrow |
| Graphik | 500 | normal | H4 |
| GT Super Text | 400 | italic | Serif H1 |

## Open

None right now.

