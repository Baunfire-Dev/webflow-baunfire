# Design tokens

Status: proposal, not applied to Webflow yet. See `decisions.md` for open questions.

## V2 Webflow variable collections (toolkit, dummy values)

Fluid Sizing, Palette, Theme, Typography, Spacing, plus an empty Base collection. Fluid sizes are `clamp()` between `--_fluid-sizing---viewport--min` (30rem) and `--_fluid-sizing---viewport--max` (90rem).

## Colors (Figma)

| Figma name | Value |
|---|---|
| Lavender | `#C8A3EF` |
| Sky Blue | `#70D6FF` |
| Lime Green | `#CDFF06` |
| Sand | `#F7EFE9` |
| Black | `#000000` |
| Off-Black | `#1C180E` |
| Dark Gray | `#3D3D3D` |
| Functional / Dark Grey - Text | `#474545` |
| Off Black - sub copy | `#4D4D4D` |
| Off Black - Line art | `#CCCCCC` |
| Keyline Silver | `#E6E5D9` |
| Hairline color | `#E5E5E5` |
| White | `#FFFFFF` |

Gradients (Figma "Gradients" frame): white bg + purple, black bg + purple, white bg + sand. Desktop 1440x810, mobile 393x430.

The toolkit's state colors (success, warning, error) have no Figma equivalent.

## Fonts

| Role | Family |
|---|---|
| Sans headings, display | Avantt (SemiBold 600, ExtraBold 800) |
| Body, H4, quotes, links, eyebrow | Graphik (Regular 400, Medium 500) |
| Serif headline | GT Super Text (Book Italic 350) |

## Type scale (desktop / mobile, px)

Letter spacing in Figma is read as percent (-4 = -0.04em).

| Style | Font | Size | Line height | Tracking |
|---|---|---|---|---|
| Display 1 | Avantt ExtraBold | 80 / 36 | 1.0 | -4% |
| H1 | Avantt SemiBold | 56 / 32 | 1.0 / 1.2 | -4% |
| H2 | Avantt SemiBold | 40 / 28 | 1.2 | -4% |
| H3 | Avantt SemiBold | 28 / 20 | 1.2 | -1% / -4% |
| H4 | Graphik Medium | 16 / 16 | 1.3 | -3% |
| Serif H1 | GT Super Text Book Italic | 56 / 32 | 1.2 | -4% / -3% |
| Quote 1 | Graphik Regular | 28 / 20 | 1.6 | -2% |
| Quote 2 | Graphik Regular | 20 / 20 | 1.5 / 1.6 | -1% / -2% |
| Body 1 | Graphik Regular | 16 / 16 | 1.8 | -1% |
| Body 2 | Graphik Regular | 14 / 14 | 1.8 / 1.6 | -1% |
| Body 3 | Graphik Regular | 12 / 12 | 1.3 | 0 |
| Link 1 | Graphik Regular | 16 / 16 | 1.6 | -1% |
| Link 2 | Graphik Regular | 12 / 12 | 1.3 | 0 |
| Eyebrow 1 | Graphik Regular | 12 / 12 | 1.5 | +1% |

Proposed toolkit mapping: Display 1 new, H1-H4 to h1-h4, Serif H1 new, Quote 1/2 new, Body 1 to p-base, Body 2 to p-sm, Body 3 to p-xs, Eyebrow 1 to eyebrow. Toolkit h5, h6, p-lg have no Figma match.

## Spacing (Figma "Spacing + Padding")

| Figma | px | Toolkit variable |
|---|---|---|
| XXXS | 4 | space/3xs |
| XXS | 8 | space/2xs |
| XS | 16 | space/xs |
| S | 24 | space/sm |
| BASE 1 | 32 | space/md |
| BASE 2 | 48 | space/lg |
| LG | 64 | space/xl |
| XL | 96 | space/2xl |
| XXL | 120 | space/3xl |
| XXXL | 160 | space/4xl |

Figma gives one set only (no mobile values).

## Grid and container

| | Desktop | Mobile |
|---|---|---|
| Frame | 1440 | 393 |
| Side margin | 80 | 20 |
| Columns | 12 | 4 |
| Gutter | 24 | 16 |
| Content width | 1280 | 353 |

Proposed: container/max 80rem (unchanged), container/padding 1.25rem to 5rem, fluid viewport min 24.5625rem (393px), max 90rem (1440px).

## Radius

Figma: Radius/Mobile 6px. No desktop radius token found yet.
