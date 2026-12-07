# Baunfire — Webflow external build

## Start here

| What | Where |
|---|---|
| Production (live since Dec 1 2026) | https://baunfire.com |
| Staging (V2, what we build; was baunfirev2.webflow.io) | https://baunfire.webflow.io (Webflow site `6aea3daf73f5ac165fba3052`). Publish to the webflow.io subdomain only unless Rich says to publish production. |
| Old site (reference only) | Previous Webflow site `69a5854a350b449976bf97ac` (reference for motion and behavior; it no longer owns baunfire.webflow.io, the V2 site took that subdomain at launch). If it asks for a password, Rich types it; Claude never does. |
| Figma (reference for layout and spacing) | file `NztXxlg0nfuJ3PM5Y8OE0F` (Baunfire - Development), Home page `2928:83847` |
| Repo on Rich's machine | `C:\Users\shini\Documents\Baunfire\webflow-baunfire` (Cowork mounts it at `$HOME/mnt/webflow-baunfire`) |
| Repo on Harvey's machine | `Desktop\Projects\webflow-baunfire` (Windows `C:\Users\jimen\Desktop\Projects\webflow-baunfire`, Mac `/Users/harvey/Desktop/Projects/webflow-baunfire`; also mounted at `$HOME/mnt/webflow-baunfire`) |

Then read `docs/README.md` and `docs/rebuild-plan.md` > Current state. Everything needed to pick the work back up is in `docs/`; don't ask Rich for links or context that is written there.

### How Rich wants the work done

- The old site is a reference, not a spec. Keep its motion (eases, durations) unless Rich says otherwise, but improve the approach: performance, SEO, semantic HTML, accessibility. This applies to everything.
- Layout and spacing follow Figma. Figma annotations (notes beside a frame) override the old site.
- Section build flow: read the Figma section and the old site section, send Rich a short plan, wait for his go, then build. Update `docs/` when the section is done.
- Ask before changing how an existing feature works.
- Sizes that differ between Figma desktop (1440) and mobile (393) are one fluid `clamp()` across 393 to 1440, never breakpoint overrides. Breakpoints are only for layout changes (column count, stacking). Formula in rem: slope = (desktop - mobile) / 65.4375, intercept = mobile - slope * 24.5625, value `clamp(mobile, intercept + slope*100 vw, desktop)`. Write plain numbers: a `var()` inside the value gets collapsed into a single variable binding by the Webflow MCP.
- Units are rem. No em dashes in writing. Short answers. Every delivery ends with release notes.
- Claude doesn't commit, push or publish. Rich pushes, then publishes Webflow; live checks happen after that.
- Every delivery says what Rich has to do: **code update** (repo only, push to `main`, Cloudflare serves it, no Webflow publish), **publish** (Webflow only), or **both**.
- Section builds follow the `baunfire-section-build` skill in `docs/skills/` (install steps in `docs/skills/README.md`).

## Conventions

These apply to everyone working in this repo, whether a developer or Claude.

**GSAP defaults match the old site:** `gsap.defaults({ ease: 'signature', duration: 0.7 })` in `app/vendor.js` (the old site's `osmo` ease and 0.7s). Old code that names no ease or duration relies on this.

**Drop all comments.** No explanatory comments, no section banners, no JSDoc — in JS, CSS, or config. Write the code bare and explain reasoning in chat instead. Leave existing comments alone unless asked to touch them.

**Build layout with template literals, not `createElement`.** Small functions that each return an HTML string, composed with `.map().join('')`, then one `insertAdjacentHTML`. Not append chains.

```js
const imageHTML = (image, hidden) => `
    <div class="gsi-img-c"${hidden ? ' aria-hidden="true"' : ''}>
        ${image.innerHTML}
    </div>
`;
```

**Keep per-block constants inside the `defineBlock` callback**, not at module scope. Only the import sits at module level.

**CSS nests with `&-` suffixes.** One root block per file, children as `&-container` / `&-item` / `&-inner` under a shared prefix.

**Answer plainly.** Short, direct, no padding.

**Don't ask for permission on routine work.** Reading or writing Webflow, editing repo files, running builds, and similar non-destructive steps: just do them. Only ask first before something destructive (deleting elements, components, styles or files, unregistering components, publishing, pushing) or before changing how an existing feature behaves.

## Docs

`docs/` holds the rebuild context: plan, design tokens, old-site audit and decisions. Read `docs/README.md` first and keep the files current as steps finish. `docs/where-things-live.md` decides whether a value goes in Webflow or the repo; follow it.

## What this repo is

Webflow holds the markup. This repo holds the behavior and the CSS. Nothing here is a site — `index.html` is just a placeholder splash.

The Webflow site loads the bundles from jsDelivr with a major-version range (Rich, Dec 8 2026): head has a preconnect + `https://cdn.jsdelivr.net/gh/Baunfire-Dev/webflow-baunfire@1/assets/css/bundles/styles.css`; footer has `core.min.js` then `custom.min.js` from the same `@1` path, both `defer`. `@1` resolves to the newest `v1.x.x` tag.

Releases are automatic (`.github/workflows/release.yml`): every push to `main` gets the next patch tag (`v1.0.1`, `v1.0.2`, ...) and the jsDelivr cache for `@1` is purged, so the live site picks up the new bundles within a few minutes. No manual tagging and no Webflow edit or publish for code changes. Check the Actions tab if a change does not show: a failed purge leaves the old version cached for up to about 12 hours (purge by hand: `https://purge.jsdelivr.net/gh/Baunfire-Dev/webflow-baunfire@1/assets/<path>`). For a breaking change push a `v2.0.0` tag by hand and switch the Webflow custom code to `@2`. To roll back, delete the bad tag on GitHub and purge `@1`.

Cloudflare Pages (`https://webflow-baunfire.pages.dev`, `config.json` `templateURL`) still builds every push and can be used instead (push = live in about 5 minutes, `_headers` caches the bundles for 5 minutes).

### Webflow access

The Webflow MCP can be used to inspect **and** build: create elements, components, props, styles and variables as needed without asking. Structural markup belongs in Webflow (not injected by JS); behavior and extra CSS ship from this repo. Ask first only before destructive changes (removing elements, styles or components) or publishing.

- Site: Baunfire V2 — `6aea3daf73f5ac165fba3052`
- Home page: `6aea3db173f5ac165fba3069`
- Design Styles page: `6aea4635e9b489aff56f7a06`
- Previous build (reference only): Baunfire — `69a5854a350b449976bf97ac`

Useful calls: `data_element_tool` (`get_all_elements` with `scope_component_id` reads inside a component definition; page-level `query_elements` will **not** see elements nested in component instances), `data_style_tool` (`query_styles` with `include_properties` + `include_breakpoints`).

Webflow breakpoint names map to: `main` ≥992px, `medium` ≤991px, `small` ≤767px, `tiny` ≤479px.

## Build

```
npm run dev      # tailwind --watch + esbuild --watch + serve on :3000
npm run build    # build:css && build:js
```

- **CSS** — `assets/css/theme/tailwind.css` is the entry. It imports the theme partials, then `@import-glob "../blocks/*.css"`. Output: `assets/css/bundles/styles.css`.
- **JS** — `build/generate-manifest.js` scans `assets/js/blocks/*.js`, reads the selector out of each `defineBlock('<selector>', ...)` call, and writes `assets/js/blocks/index.js`. esbuild then bundles `app/index.js` → `custom.min.js` and `app/vendor.js` → `core.min.js` (IIFE, minified).

`assets/js/blocks/index.js` is **generated and gitignored** — never hand-edit it. It regenerates on every build and on every file change in watch mode. Duplicate selectors or a missing `defineBlock` call throw at build time.

### Committing

`core.hooksPath` is `hooks/`, so `hooks/pre-push` runs on push. It fails the push if the build fails **or** if rebuilding changes anything under `assets/js/bundles` / `assets/css/bundles` — meaning the committed bundles must match the committed source. Always `npm run build` and commit the bundles alongside the source.

## Architecture

`baunfire` (`assets/js/app/baunfire.js`) is a tiny module registry on `window`. `app/index.js` registers `Global`, `Animation` (`site/animation.js`), `Header` (`site/header.js`), and every block, then calls `baunfire.ready()` on DOM ready.

Where JS goes (same as Opnovix): `blocks/` for one section each (nothing reusable), `site/` for site-wide behavior (`animation.js` motion such as the logo hover, `global.js` utilities such as the current year, `reveal.js`, `parallax.js`, `cursor.js`, `theme.js`, `transitions.js`), `helpers/` for functions that blocks import (`helpers/reel.js`, `helpers/intro.js` for hero intro timing, `helpers/card-slider.js` for draggable card rows, `helpers/indent.js` for hanging indents that fit the line, `helpers/ellipse.js` for the ellipse draw values and `drawOnView()`, the draw-on-scroll used by the Footer CTA and Icon Text Centered ellipses, `helpers/markers.js` for the `?markers` reveal debug overlay). Shared partial CSS goes in `assets/css/theme/` (`reel.css`), never `assets/css/blocks/`.

A block is one file in `assets/js/blocks/`:

```js
import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.<name>', (els, baunfire) => {
    const MOTION = { duration: 1.5, ease: 'expo.out' };
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleThing(self);
        });
    };

    const handleThing = (self) => {};

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
```

Opnovix style: constants at the top, `script()` loops `els` and calls named `handleX(self)` functions, `script()` runs at the end, cleanups are returned. `assets/js/blocks/hero-homepage.js` is the reference block.

`els` is the `querySelectorAll` result for the selector inside the current page container — the block is skipped when nothing matches, so no guard is needed. Args: `(els, baunfire, container)`. Blocks run on every page (Barba): each one runs inside a `gsap.context`, so its tweens and ScrollTriggers are reverted automatically when the page leaves. If a block adds listeners or observers, return a cleanup function from the callback and it runs on leave.

Site modules (`site/*.js`) can have `init(baunfire)` (once, on first load, for things outside the container such as the header) and `mount(els, baunfire, container)` (every page, same rules as blocks). `Theme` (`site/theme.js`) switches `data-theme-nav` / `data-bg-nav` on body and header from the section in the middle of the screen. `Cursor` (`site/cursor.js`) shows the label bubble over `[data-cursor-text]` elements. `Reveal` (`site/reveal.js`) and `Parallax` (`site/parallax.js`) handle `data-reveal`, `data-reveal-group` and `data-parallax`. `Media` (`site/media.js`) plays `video[data-hover-video]` on hover (touch: while on screen). `Transitions` (`site/transitions.js`) runs Barba with the old site's transitions and calls `baunfire.mount(container)` / `unmount()`; it must stay last in `registerModules`.

GSAP, ScrollTrigger, ScrollToPlugin and Lenis are loaded by `core.min.js` and put on `window`, so blocks use bare `gsap` / `ScrollTrigger` without importing. Lenis drives `ScrollTrigger.update` and `gsap.ticker`.

Useful helpers on `baunfire.Global`: `screenSizeChange()` (refresh ScrollTrigger + Lenis after injecting DOM), `siteScrolling(enabled)`, `fancyLog`.

### Webflow section selectors

Sections are a `Section` component whose root is `<section class="g-section">` with a `Class` prop bound to the `class` attribute. Setting that prop to `hero-home` renders `<section class="g-section hero-home">`, which is why blocks select `section.<block-name>`.

## Tailwind — known gotcha

`tailwind.config.js` has `content: { extract }` with **no `files`**, so Tailwind reports "No utility classes were detected" on every build and strips everything inside `@layer components`.

- `@apply` works fine (it resolves from the theme, not from content scanning).
- Fluid utilities (`~gap-[0.75rem]/[1.25rem]`) work in `@apply` and compile to `clamp()`.
- **Do not wrap block CSS in `@layer components`** — it compiles to nothing. Write bare nested rules, same as the theme partials.

Screens: `sm` 23.4375rem, `md` 48rem, `lg` 62rem, `xl` 75rem, `1xl` 81.25rem, `2xl` 90rem. `md`/`lg` line up with Webflow's `small`/`medium` boundaries.

Shared keyframes live in `assets/css/theme/global.css` (`scrollUp`, `scrollDown`, `scrollLeft`, `scrollRight`).

**Commits:** Developers commit and push themselves. Claude does not commit or push, and does not include git commit/push commands in replies unless asked.
