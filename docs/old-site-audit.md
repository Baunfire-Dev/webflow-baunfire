# Previous build audit

Site: Baunfire `69a5854a350b449976bf97ac` (baunfire.webflow.io, password protected). Reference only, nothing is copied over wholesale.

## How code is loaded

No site or page custom code. Two components on every page:

- `global-before`: embed loading `lenis.css` and `https://slater.app/19266/56824.css` (style.css), plus gradient layers, navigation, custom cursor, page transition panel and an animated grid overlay.
- `global-after`: embed loading GSAP 3.14.2 (ScrollTrigger, CustomEase, SplitText, DrawSVGPlugin, Flip, Draggable, InertiaPlugin, Observer), Lenis 1.3.17, Barba 2.10.3, then `https://slater.app/19266/56823.js` (index.js).

Local copies: `docs/old-site/index.js` and `docs/old-site/style.css` (downloaded 2026-11-05). The slater.app URLs are blocked for Claude's sandbox network but open in Chrome.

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

## Scroll-driven sections (pinning feel)

The old site never uses ScrollTrigger `pin`. Its scroll sections (Home services scroll, Services process scroll, About ethos scroll) all use the same recipe, measured live (Nov 2026):

- Markup: a tall `__content` (Home services: 3801px, 3x the screen) holding a `__sticky` child (`position: sticky; top: 0`, one screen tall). The browser does the locking natively, so there's no fixed/pin-spacer swap and no one-frame jump.
- One ScrollTrigger on `__content`, `start: "top center"`, `end: "bottom center"`, `scrub: true` (Lenis lerp 0.165 gives the smoothing). The motion range is longer than the lock: it starts half a screen before the sticky engages and ends half a screen after it lets go. About 17% of the motion happens on the way in and 17% on the way out.
- Why it doesn't feel like a pin: something is already moving when the page stops, and still moving when it starts again. The eye follows that motion, so the hand-off from vertical scroll to the effect is never a full stop. A pin whose effect starts exactly at the lock (page stops, then the effect starts from zero) reads as "stuck".
- Measured on the carousel (same wheel input): ScrollTrigger pin with the range equal to the lock had a 2857 px/s frame-to-frame velocity jump at the lock (vertical to zero, horizontal from zero). The sticky + lead-in version peaked at 1107 px/s, with cards moving diagonally in and out of the lock.

Rule for V2: scroll-locked sections use CSS sticky inside a tall wrapper, and the scrubbed range starts before the lock and ends after it, linear (`ease: 'none'`), `scrub: true`. Learned on the carousel (Rich, Nov 2026):
- Keep it moving the whole time it's on screen (range from entering at the bottom to leaving at the top). Any stretch where it's visible but still reads as stuck, scrolling down or back up.
- The motion before and after the lock is extra, not taken from the content: content must be fully readable while locked (first item in place when it locks, last item in place when it unlocks).
- Round the corner. Sticky stops the vertical motion in one frame; if the sideways (or other) motion only starts there, the eye feels the stop. Ease vertical speed down and the new motion up over the same stretch of scroll so the total speed is constant (a small translateY on the sticky element handles the vertical part).

## Button hover (style.css)

Markup: `.btn > .btn__inner > [arrow, text, arrow]`, inner has `overflow: hidden`.

- Leading arrow: absolute, opacity 0, `translateX(-3em)`.
- Hover (only `(hover: hover) and (pointer: fine)`): leading arrow to `translateX(-0.125em)` + opacity 1, text `translateX(2em)` (nav 1.5em, link 1.25em), trailing arrow `translateX(3em)` + opacity 0.
- Transforms and opacity use `--animation-default`; background and color use `--animation-ease`.
- Themes via `data-theme`: neutral (dark bg, lime arrow), nav (smaller), copy, link.

Rebuilt in V2 as `assets/css/theme/hovers.css` (see `design-tokens.md` > Buttons).

## Measurements (live site, for matching)

Nav, desktop (values at 1440 design size): bar about 92px tall; pill 40px tall, rgba(0,0,0,.08) with 10px blur, 16px side padding, links 14px Graphik, -2% tracking, 16px padding each side; "Let's talk" button lavender, 16px text, 40px tall, 24px side padding.

Nav, 991px and below (design px):
- Right side: "Contact" pill (rgba(0,0,0,.08), 12px text, 32px tall, 16px side padding) and a 48x32 menu pill whose lavender background fades in when open.
- Menu: `.nav-mobile__tile` is only as tall as its content (max the screen) over `.nav-mobile__dark` (black, opacity .7). Tile top band 92px sand; below it white with a sand fade (256px, eased stops) at the top and a 50% lavender fade (256px) at the bottom. Clip-path wipe 1s open, 0.7s close, ease 0.55,0.05,0.05,1.
- Content: padding 48 top, 60 bottom, 48 between blocks. Links 28px Graphik, line height 1.6, 6px apart, 20px side padding; current page dot 8.8px lavender at translateX(-1em).
- Contact rows: padding 0 20 8, 40px column gap, equal columns. Titles `h-xxs` Avantt 17px / 600 / 1.3 with 10px top margin; emails 12px with `data-underline-link="alt"` (25% underline that wipes out right, back in from left after 0.3s). Second row "Our office": address 12px / 1.3 (padding 8 0 20) and phone link.

Font scaling: Osmo system, see `decisions.md` > Font scaling vs the old site.

## Feature catalogue (step 4)

Every behavior in the old build, where it's used, and how we rebuild it. The old site is a reference, not a spec: same look and feel, better approach where there is one. "Done" means already rebuilt in V2.

### Global (done in step 3)

| Feature | V2 |
|---|---|
| Lenis, Barba transitions, nav, theme on scroll, scroll direction, logo hover, gradients, cursor (text), current year, page reveals (`data-reveal`, `data-reveal-group`), global parallax | Done. See `components.md`. Cursor image mode dropped (old site used it on the Services / Clients FAQ image hovers). |
| Animated design grid overlay | Dropped. |
| Gradient video (`.gradients video`) | Not on the live site any more. Dropped. |

### Shared components

| Feature | Old build | Used on | Rebuild plan |
|---|---|---|---|
| Media (`data-media-init`) | Video per card: modes autoplay / hover / click, touch fallback, IntersectionObserver play/pause (10% margin), pauses on tab hide, 200ms hover-out delay, placeholder fades out when playing. One observer per video, listeners never removed. | Everywhere (29 on Home, 73 on Blog) | Media component with Image, Video URL and Mode props. One shared observer for all videos, `preload="none"` until first play, cleanup on page change. Keep the modes and status attribute. |
| Card hover (work and blog cards) | Media `clip-path: inset(0.375em round radius)` on hover (0.7s respond), alt underline on the title, cursor text "View case study" / "Read more". | Home, Work, Blog, case pages | CSS only in `hovers.css` plus `data-cursor-text` on the card. |
| Logo wall cycle (`data-logo-wall-cycle-init`) | Shuffles logos into visible slots, swaps one every 1.5s (out up, in from below, 0.9s expo.inOut). ScrollTrigger pauses off-screen. Re-runs `getComputedStyle` on every item each swap to count visible slots. Logos invert on dark sections. | Home logo garden, Clients, FAQ image | Home logo garden is static in the new design (Figma note), so no cycle there. If Clients or FAQ still cycle: block with a fixed slot count per breakpoint read once (and on resize), IntersectionObserver pause, `visibilitychange` listener cleaned up (old one leaked per page). Invert on dark via section theme CSS. |
| Accordion (`data-accordion-css-init`) | CSS grid-rows 0fr to 1fr (0.7s), content slides up 1.875em, hover border fill, plus/minus icon rotate. Optional close siblings. | FAQ on Home, Services, Clients, About | CSS state + tiny click handler; add `aria-expanded` / `aria-controls` (old had none). Keep `data-accordion-close-siblings`. |
| Slider (`data-gsap-slider-init`) | Draggable + InertiaPlugin, snaps, dots, prev/next, slides-per-view from a CSS variable, turns itself off when everything fits, ARIA carousel roles. | Home clients slider and quotes, Clients, About | Same behavior, one module. Check whether a scroll-snap version is enough for the quotes first (no Draggable/Inertia download). |
| Draggable marquee | Infinite loop, drag and wheel speed it up and flip direction. | Services, About | Port with the loop paused off-screen (old ran forever) and stopped for reduced motion. |
| Filters (`data-filter-group`) | Multi-tag match, items fade/scale out (0.45s) then in, `aria-pressed` on buttons. | Work | Port as is; CSS states already clean. |
| Copy email (`data-copy-text`) | Copies text, `data-copy-status` true for 2s. Function defined twice. | Every page (footer) | Small global handler, one delegated click listener. |
| Form validation (`data-form-validate`) | Custom required/min/max/email checks, filled state, honeypot timing. | Let's talk | Revisit with the form build; prefer native validation + HubSpot if the form moves there. |

### Video players

| Feature | Old build | Rebuild plan |
|---|---|---|
| Showreel player (`data-bunny-player-init`) | Bunny HLS (`.m3u8`) with custom controls (timeline, buffer, mute, fullscreen, time). Relies on hls.js, which the old site never loads: the reel only plays in Safari. | Done: direct MP4 links with native controls (Reel component). |
| Mini showreel lightbox (`data-mini-showreel-open`) | GSAP Flip from the thumbnail to a fixed lightbox (1s signature ease), Esc to close. Adds document/window listeners on every page load and never removes them. | Done: Reel component, native `dialog` (focus trap and return), same 1s grow motion without Flip, cleanup on page change. |

### Section-specific scroll scenes

| Feature | Old build | Used on | Rebuild plan |
|---|---|---|---|
| Home header | `h-xl` lines rise in (0.8s, stagger 0.0675), deco circle path draws (DrawSVG 30% to 130%, 1.75s), three media fade from blur and fly in from scaled 0.5 (2s expo.out). | Home | Done: `hero-homepage` block with DrawSVGPlugin (now free and in `core.min.js`). The new design has the reel instead of three media. |
| Prefooter / Large CTA | Same circle draw + three media fly-in when it reaches 66% of the screen. | Every page | Same block as the home header motion, triggered on scroll. |
| Services scroll | Scroll-scrubbed: one item at a time (title words, paragraph lines), images in 3D drift, scale, rotate and blur per frame via `gsap.set` on every scroll update, SVG progress path. Mobile check done once at load. | Home | Rebuild as one scrubbed timeline per item (GSAP interpolates, no per-frame object building), drop the animated `blur()` filter (expensive repaint) or limit it to one image, `gsap.matchMedia` for mobile. |
| Process scroll | Same pattern as services scroll with media swap per step. | Services | Same engine as services scroll. |
| Ethos scroll | Titles fade from 0.1 + blur in and out as they pass, SVG path draws with progress. | About | Opacity only (blur optional), path via `stroke-dashoffset`. |
| Team photos | Swaps a random photo every 1.25s with a 0.6s fade, `setInterval` paused off-screen. | About | GSAP delayed call instead of setInterval, IntersectionObserver pause, stop for reduced motion. |
| Case parallax | Case hero image moves 50% and darkens while scrolling out. | Case studies | Case header block. |

### Home page map (Figma order to old section)

| Figma section | Old section | Features |
|---|---|---|
| 1 Home header | home-header | page intro, deco circle, media fly-in |
| 2 Home logo garden | home-logowall | logo wall cycle (dropped: static logos in the new design) |
| 3 Recent work | work-grid (is--home) | media, card hover, cursor text |
| 4 Reel lightbox | showreel | mini showreel + Bunny player |
| 5 Partner your way | services-scroll (likely; confirm in Figma) | services scroll |
| 6 Success | services-scroll after sections (likely; confirm in Figma) | reveals |
| 7 Partnering with forward thinking clients | clients-slider | slider |
| 8 The horizon leans forward | blog-grid | media, card hover, cursor text |
| 9 FAQs | faq-image | accordion, logo wall |
| 10 Kind words from kind clients | quotes-slider | slider |
| 11 Large CTA | prefooter | circle draw, media fly-in |

Build order suggestion: shared pieces first as each section needs them (Media with section 1, card hover with section 3), so later sections only add their own block.

### Work detail page map (V1 reference: /work/sapphire)

The V2 design is different, so this is motion reference only.

| V1 section | What it does | Motion |
| --- | --- | --- |
| case-header (dark) | H1, intro, full-width media at the bottom | H1 `h-split` (words, our `words`), intro `split` (lines), media `fade`. Media parallax (`initCaseParallax`, index.js ~1277): scrubbed from media top at screen top to media bottom at screen top, inner moves `yPercent: 50` inside a clipped frame, black overlay goes 0 to 0.5 opacity, ease `0.2, 0, 0.5, 0.5` (our `--ease-parallax`) |
| case-intro | Eyebrow, large text, live site link, Services (CMS list) | one `data-reveal-group` |
| case-media | Image or video rows (2:1, 4:5 + 5:4) | `data-reveal-group` with a nested list, items stagger |
| case-quote (skyblue background) | Quote card: text, author photo, name, role | card is one `data-reveal-group` |
| work-grid is--case (lavender, dark) | "Recent work" cards with hover video, cursor "View case study", Explore all work | reveal group; it does not hide the current project |
| prefooter | Large CTA | same as Home |

All V1 media slots take an image or an autoplay video (`initMediaSetup`, loads when in view).
