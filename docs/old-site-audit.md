# Previous build audit

Site: Baunfire `69a5854a350b449976bf97ac` (baunfire.webflow.io, password protected). Reference only, nothing is copied over wholesale.

## How code is loaded

No site or page custom code. Two components on every page:

- `global-before`: embed loading `lenis.css` and `https://slater.app/19266/56824.css` (style.css), plus gradient layers, navigation, custom cursor, page transition panel and an animated grid overlay.
- `global-after`: embed loading GSAP 3.14.2 (ScrollTrigger, CustomEase, SplitText, DrawSVGPlugin, Flip, Draggable, InertiaPlugin, Observer), Lenis 1.3.17, Barba 2.10.3, then `https://slater.app/19266/56823.js` (index.js).

Local copies: `docs/old-site/index.js` (downloaded 2026-11-05). `docs/old-site/style.css` still to be saved. The slater.app URLs are blocked for Claude's sandbox network but open in Chrome.

## index.js map

Osmo page-transition boilerplate (Barba + Lenis + GSAP). Line numbers refer to `docs/old-site/index.js`.

| Lines | What |
|---|---|
| 1-95 | Setup, eases (`osmo` = 0.55,0.05,0.05,1; `ease` = 0.45,0.05,0.55,1; default 0.7s), function registry (once / beforeEnter / afterEnter) |
| 97-312 | Page transitions: once, leave (fade 0.4s), enter (fade 0.5s), reveal timeline (h-xl lines, `data-reveal` split / split-before / fade / h-split, header SVG draw, home header media) |
| 314-412 | Barba hooks and init |
| 413-525 | Helpers: theme config, Lenis (lerp 0.165, wheelMultiplier 1.25), resetPage, debounce, nav aria-current sync, page cleanups |
| 530-578 | Navigation open/close (`data-navigation-status`, `data-navigation-control=toggle`, Esc, closes above 991px) |
| 580-603 | Logo hover: paths jump -0.25em then elastic back |
| 605-728 | Section theme on scroll: picks the section at mid-viewport, sets `data-theme-nav` / `data-bg-nav` |
| 730-754 | Scroll direction and scrolling-started attributes (threshold 10px, top 50px) |
| 756-827 | Design grid overlay (dropped) |
| 829-1048 | Gradient video, media setup (Bunny video autoplay/hover/click) |
| 1049-1356 | Logo wall cycle, filters, case parallax |
| 1357-1450 | Custom cursor (text / image, edge aware, quickTo 0.6 power3.out) |
| 1451-1514 | Current year, prefooter reveal |
| 1515-1692 | Copy to clipboard, accordion, form validation |
| 1693-2335 | Bunny player, mini showreel |
| 2336-2750 | GSAP slider |
| 2751-3662 | Services scroll, process scroll, ethos scroll, team photos |
| 3663-3762 | Draggable marquee |
| 3763-3836 | Global parallax (`data-parallax` attributes) |
| 3837-end | Content reveal groups (`data-reveal-group`, stagger, distance, nested) |

## Markup conventions

- Body is the Barba wrapper (`data-barba="wrapper"`), `main` is the container. Body carries `data-theme-nav`, `data-bg-nav`, `data-scrolling-direction`, `data-scrolling-started`, `data-navigation-status`.
- Sections carry `data-theme-section` (light/dark) and `data-bg-section` (lavender, cream, skyblue, limegreen) to drive nav theme and background color changes on scroll.
- `data-reveal-group` on containers for staggered reveals.
- Cursor: `data-cursor`, `data-cursor-type`, `data-cursor-text-target`, `data-cursor-image-target`.
- Transition: `data-transition-wrap`, `data-transition-panel`.
- Classes are BEM style (`home-header__content`, `is--home`), sizes in em.
- One variable collection ("Default"): colors, em paddings and gaps, nav height, button heights, radius.

## Components

navigation, btn, aspect-ratio, cover-media, media, logo-wall, logo-wall-select, work-card, blog-card, clients-card, footer, prefooter, btn-copy-email, article-header, article-rich, careers, faq, faq-image-item-tag, faq-image-item-logo, globe, globe-group, quotes-slider, tag, showreel, flag, deco-header-circle.

Media props: image, alt, Bunny CDN video source, video mode (autoplay, hover, click). Showreel uses a Bunny HLS source.

## Home page structure

home-header, home-logowall, showreel, work-grid, services-scroll (with three colored "after" sections), clients-slider, quotes-slider, blog-grid, faq, prefooter, footer.

## Pages and CMS

Pages: Home, Work, Services, Clients, About, Blog, Contact (lets-talk), Styleguide, 404, Password.
CMS templates: Case Studies, Services, Media, Quotes, Case Categories, Client Logos, Legal, Blog Articles, Blog Categories, Careers, FAQs, Team Members.

## Motion values (style.css)

| Variable | Value | Our motion.json name |
|---|---|---|
| --cubic-default | cubic-bezier(0.55, 0.05, 0.05, 1) | signature |
| --cubic-default-out | cubic-bezier(0.4, 0.25, 0, 1) | respond |
| --cubic-ease | cubic-bezier(0.45, 0.05, 0.55, 1) | neutral |
| --animation-default | 0.7s cubic-default | |
| --animation-default-slow | 1s cubic-default | |
| --animation-default-out | 0.7s cubic-default-out | |
| --animation-ease | 0.7s cubic-ease | |

## Button hover (style.css)

Markup: `.btn > .btn__inner > [arrow, text, arrow]`, inner has `overflow: hidden`.

- Leading arrow: absolute, opacity 0, `translateX(-3em)`.
- Hover (only `(hover: hover) and (pointer: fine)`): leading arrow to `translateX(-0.125em)` + opacity 1, text `translateX(2em)` (nav 1.5em, link 1.25em), trailing arrow `translateX(3em)` + opacity 0.
- Transforms and opacity use `--animation-default`; background and color use `--animation-ease`.
- Themes via `data-theme`: neutral (dark bg, lime arrow), nav (smaller), copy, link.

Rebuilt in V2 as `assets/css/theme/hovers.css` (see `design-tokens.md` > Buttons).
