# Rebuild plan

## Goal

Rebuild baunfire.com on the Baunfire V2 Webflow site using our approach: structure in Webflow components with props, behavior and extra CSS in this repo as blocks. Reuse layout ideas from the previous build, but make everything easy for editors to update. The site is heavily animated.

## Sources

| Source | Reference |
|---|---|
| New Webflow site | Baunfire V2, site `6aea3daf73f5ac165fba3052`, published at https://baunfirev2.webflow.io |
| V2 Design Styles page | `6aea4635e9b489aff56f7a06` |
| V2 Home page | `6aea3db173f5ac165fba3069` |
| Previous Webflow site (reference only) | Baunfire, site `69a5854a350b449976bf97ac`, published at https://baunfire.webflow.io (password protected; Rich enters it in the browser pane) |
| Figma Home page | `2928:83847` (desktop). Sections: Home header `3582:74557` / mobile `3582:74621`, Home logo garden `3582:75216` / mobile `3582:75496` |
| Figma | file `NztXxlg0nfuJ3PM5Y8OE0F` (Baunfire - Development) |
| Figma style guide page | `5001:66565` (Color `5001:66825`, Typography `5001:66793`, Space & Radius `5001:66705`, Grid `5001:66764`, Gradients `5001:66668`, UI `5001:66671`) |

Figma section components live in the "Components" frames on the style guide page. Each section has a `Desktop=True` and `Desktop=False` variant.

## Steps

| # | Step | Status |
|---|---|---|
| 1 | Design tokens: map Figma onto the V2 toolkit variables, upload fonts | Done |
| 2 | Base classes: g-h*, g-p-*, g-eyebrow, g-btn, g-container, g-section on new tokens | Done |
| 3 | Global shell, in this order: 3c header + mobile menu, 3a scroll foundations, 3b section themes, 3d footer, 3e gradients, 3f cursor, 3g Barba page transitions, 3h reveal + parallax | Done. 3a, 3b, 3c (desktop), 3d and 3g verified live. Still to check live after push + publish: 3e gradients, 3f cursor, 3h reveals + parallax, and the Nov 2026 mobile header (375 / 768). |
| 4 | Old-site code audit: catalogue every animation in its style.css / index.js | Done: `old-site-audit.md` > Feature catalogue and Home page map |
| 5 | Home page sections one at a time: Figma section, Webflow Section component, block JS/CSS | 1 Hero homepage (+ Reel) built, verify after push + publish. 2 Home logo garden: plan sent, waiting on Rich (see Current state) |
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

Last updated Nov 7, 2026. Pick up here.

Built (details in `components.md`):
- Section component now has Top / Bottom spacer props (group Spacings, Spacer variants None to 4xl, Base 7.5rem). Hero homepage: set its Bottom to None if not done yet (no bottom spacing in Figma).
- Global shell: header (desktop + Nov 2026 mobile menu), footer, Lenis, section themes with a per-page start theme (Header Theme prop), Barba transitions, background gradients, cursor (text only), reveals, parallax.
- Home 1, Hero homepage: Webflow component Hero Homepage Inner in a Section (Class `hero-homepage`, Theme light, Background lavender), block `hero-homepage.js`, reusable Reel (`helpers/reel.js`, `css/theme/reel.css`). Rich set `ELLIPSE.start` to -6.
- The sand fade at the top of the Figma hero is the `cream-reversed` background gradient: it shows at the top of light pages until the first 50px of scroll (`gradients.css`), like the old site.

Uncommitted in the repo right now: `hero-homepage.js` (`ELLIPSE.start` -6) and `custom.min.js`.

Waiting on Rich:
- Push + publish, then live checks on baunfirev2.webflow.io: gradients (including the hero sand fade), cursor, mobile header at 375 and 768, hero intro and reel.
- Reel: the MP4 links (loop + full reel) and the poster image.
- Home logo garden, two answers: (1) logos from a new CMS collection "Client Logos" (Name, Logo, Scale, Show on home; reusable on Clients) or static slots in the component; (2) whether he has the logo SVGs, or Claude exports them from Figma.

Next: Home 2, logo garden (Figma `3582:75216` desktop, `3582:75496` mobile). Plan sent to Rich:
- Section Background `cream` (Figma note: this module triggers the sand gradient), Theme light.
- Component Home Logo Garden Inner: `h2.g-h1` (Figma 56 / 32 = our H1 size; 120% line height on mobile is already on `g-h1`) with a lavender dash span and an `em` in GT Super Text italic 400 for "shaping what's next". Classes `hlg-title`, `hlg-dash`, `hlg-serif`, `hlg-logos`, `hlg-logo`.
- Logos: static (Figma note: no looping, so the old logo wall cycle is not ported for Home). `ul`/`li` grid, 6 per row on desktop (cells 147px), 3 per row at small and below (cells 80px, rows about 72px). Real `img` with the brand name as alt, lazy, fixed size. Optional per-logo scale replaces the old `data-logo-size`.
- Spacing: desktop 160 top, 120 bottom, 64 between heading and logos, logos inset 120 each side; mobile 120 top, 96 bottom, 48 gap, logos 309 wide.
- Motion: no block JS. `data-reveal="words"` on the heading, `data-reveal-group` on the list (old site used one reveal group on the container).

## Working notes for Claude

- Repo on the developer's machine: `C:\Users\shini\Documents\Baunfire\webflow-baunfire` (Cowork mounts it at `$HOME/mnt/webflow-baunfire`). Edit there with the device shell, don't stage files.
- Old site in the browser pane: tab `seed` on https://baunfire.webflow.io. If it asks for the password, ask Rich to type it.
- Testing: probe the live sites with scripts in the browser pane. For motion and edge cases without publishing, use a Playwright page in the cloud workspace that loads the staged bundles (Chromium there needs webm test videos, not MP4).
- Webflow MCP: grouped variant props change the rendered attribute (`data-wf--<component>--<group>-<prop>`); `grid-row-gap`, not `row-gap`, with a variable value; the Designer bridge app is usually not running, so element snapshots are not available.
- CSS build: `npx tailwindcss -i assets/css/theme/tailwind.css -o assets/css/bundles/styles.css --postcss --minify`.
- JS build from the Linux VM needs the Linux esbuild binary (node_modules were installed on Windows): `ESBUILD_BINARY_PATH=$HOME/esb/node_modules/@esbuild/linux-x64/bin/esbuild node build/compile-scripts.js` (install `@esbuild/linux-x64` into `$HOME/esb` first if missing).
- Webflow MCP limits found so far: custom `clamp()`/`calc()` variable values fail (use the Baunfire Toolkit app), but `clamp()` works as a style property value; a `background-image` gradient containing `var()` gets collapsed into one variable binding, so write gradient colors as hex/rgba; tag selectors are not reachable; variant props can't be renamed; `transform_element_to_component` only works on page-level elements (build on a page, transform, insert instances, delete the page copy); "id" is a reserved attribute name; text set at build time inside new link blocks often doesn't stick, bind it to a prop instead.
- Measuring live sites: prefer scripts over screenshots. The Chrome window may refuse to resize; load the page in a same-origin iframe of the target width (`document.documentElement.innerHTML = '<iframe src="/" style="width:991px;height:1200px">'`) and read computed styles from `iframe.contentDocument`. The old site needs the password session first.
- Other reference sites in the workspace: Opnovix `6ab413abaaaf04318cad7f8b` (root scaling source), Innocaption `6abc1b12e6c5aa93453fc1d3` (Header Mode variant source; its Edit CSS is in its Global Styles second embed).
