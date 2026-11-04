# Rebuild plan

## Goal

Rebuild baunfire.com on the Baunfire V2 Webflow site using our approach: structure in Webflow components with props, behavior and extra CSS in this repo as blocks. Reuse layout ideas from the previous build, but make everything easy for editors to update. The site is heavily animated.

## Sources

| Source | Reference |
|---|---|
| New Webflow site | Baunfire V2, site `6aea3daf73f5ac165fba3052` |
| V2 Design Styles page | `6aea4635e9b489aff56f7a06` |
| V2 Home page | `6aea3db173f5ac165fba3069` |
| Previous Webflow site (reference only) | Baunfire, site `69a5854a350b449976bf97ac`, published at baunfire.webflow.io (password protected) |
| Figma | file `NztXxlg0nfuJ3PM5Y8OE0F` (Baunfire - Development) |
| Figma style guide page | `5001:66565` (Color `5001:66825`, Typography `5001:66793`, Space & Radius `5001:66705`, Grid `5001:66764`, Gradients `5001:66668`, UI `5001:66671`) |

Figma section components live in the "Components" frames on the style guide page. Each section has a `Desktop=True` and `Desktop=False` variant.

## Steps

| # | Step | Status |
|---|---|---|
| 1 | Design tokens: map Figma onto the V2 toolkit variables, upload fonts | Done |
| 2 | Base classes: g-h*, g-p-*, g-eyebrow, g-btn, g-container, g-section on new tokens | Done |
| 3 | Global shell, in this order: 3c header + mobile menu, 3a scroll foundations, 3b section themes, 3d footer, 3e gradients, 3f cursor, 3g Barba page transitions, 3h reveal + parallax | 3c header built, waiting on review; next 3a |
| 4 | Old-site code audit: catalogue every animation in its style.css / index.js | Unblocked: readable through Claude in Chrome; button hover done |
| 5 | Home page sections one at a time: Figma section, Webflow Section component, block JS/CSS | Not started |
| 6 | Inner pages and CMS templates | Not started |

## Home page section order (from Figma)

1. Home header
2. Home logo garden
3. Recent work (work listing)
4. Reel lightbox
5. Partner your way
6. Success
7. Partnering with forward thinking clients
8. The horizon leans forward (insights 3 up)
9. FAQs
10. Kind words from kind clients
11. Large CTA
12. Footer
