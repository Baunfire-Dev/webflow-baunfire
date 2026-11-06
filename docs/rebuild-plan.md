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
| 3 | Global shell, in this order: 3c header + mobile menu, 3a scroll foundations, 3b section themes, 3d footer, 3e gradients, 3f cursor, 3g Barba page transitions, 3h reveal + parallax | 3c header and 3d footer done and verified live. 3a scroll foundations done and verified. 3g Barba moved up and done (old site's transitions, new page lifecycle); verified live (self transition). 3b section themes and the per-page start theme verified live. 3e gradients, 3f cursor and 3h reveals + parallax built (verify after push + publish). Step 3 done after that. |
| 4 | Old-site code audit: catalogue every animation in its style.css / index.js | Done: `old-site-audit.md` > Feature catalogue and Home page map |
| 5 | Home page sections one at a time: Figma section, Webflow Section component, block JS/CSS | 1 Hero homepage (+ Reel) built, verify after push + publish. Next: 2 Home logo garden |
| 6 | Inner pages and CMS templates | Not started |

## Home page section order (from Figma)

1. Home header (built as `hero-homepage`)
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

## Current state (handoff)

Last updated after the header rebuild. Pick up here.

Done since step 2:
- Root font scaling in the Global Styles component (16px to 1440, linear to 21.33px at 1920). See `design-tokens.md` > Root scaling.
- Tag styles now come from the Toolkit embed; `global.css` only keeps `strong` and the lavender link underline.
- Header restructured (see `components.md` > Header): one shared nav list of `Header Link` instances, a panel that is the desktop pill and the mobile menu, mobile Contact pill, office block, Preview/Edit mode.
- Old-site nav and font scaling measured (see `old-site-audit.md` > Measurements and `decisions.md` > Font scaling vs the old site).

Waiting on the developer:
- Commit and push the 3e files (`gradients.css`, `tailwind.css`, `header.js`, both bundles, `docs/`), then publish Webflow.
- After publishing, check theme switching and gradients on Home and `/transition-test`, and navigating between them.

Next: 5 home page, section 2 Home logo garden.

## Working notes for Claude

- Repo on the developer's machine: `C:\Users\shini\Documents\Baunfire\webflow-baunfire` (Cowork mounts it at `$HOME/mnt/webflow-baunfire`). Edit there, don't stage files.
- CSS build: `npx tailwindcss -i assets/css/theme/tailwind.css -o assets/css/bundles/styles.css --postcss --minify`.
- JS build from the Linux VM needs the Linux esbuild binary (node_modules were installed on Windows): `ESBUILD_BINARY_PATH=$HOME/esb/node_modules/@esbuild/linux-x64/bin/esbuild node build/compile-scripts.js` (install `@esbuild/linux-x64` into `$HOME/esb` first if missing).
- Webflow MCP limits found so far: custom `clamp()`/`calc()` variable values fail (use the Baunfire Toolkit app), but `clamp()` works as a style property value; a `background-image` gradient containing `var()` gets collapsed into one variable binding, so write gradient colors as hex/rgba; tag selectors are not reachable; variant props can't be renamed; `transform_element_to_component` only works on page-level elements (build on a page, transform, insert instances, delete the page copy); "id" is a reserved attribute name; text set at build time inside new link blocks often doesn't stick, bind it to a prop instead.
- Measuring live sites: prefer scripts over screenshots. The Chrome window may refuse to resize; load the page in a same-origin iframe of the target width (`document.documentElement.innerHTML = '<iframe src="/" style="width:991px;height:1200px">'`) and read computed styles from `iframe.contentDocument`. The old site needs the password session first.
- Other reference sites in the workspace: Opnovix `6ab413abaaaf04318cad7f8b` (root scaling source), Innocaption `6abc1b12e6c5aa93453fc1d3` (Header Mode variant source; its Edit CSS is in its Global Styles second embed).
