# Components (Baunfire V2)

Sizes that differ between Figma desktop and mobile are fluid `clamp()` values from 393 to 1440 on the base class (see `CLAUDE.md`). Pixel pairs below like "40 / 8" or "16 to 19" describe the two ends of that clamp, not breakpoint values. Breakpoint overrides only switch layout or mode (desktop pill vs mobile menu, column counts, stacking).

## Header

Webflow component `Header` (`dfaecc0c-c2fc-54f6-aa84-559567f9eeac`). Markup and layout classes live in Webflow; states and motion in `assets/css/theme/header.css`; behavior in `assets/js/site/header.js`.

### Structure

```
header.g-header [data-navigation-status] [data-theme-nav] [data-scrolling-started] [data-scrolling-direction]
  .g-container > .g-header-inner            grid 1fr auto 1fr on desktop so the pill is truly centred; flex at 991px and below
    a.g-header-logo [data-hover-logo]       logo SVG embed
    .g-header-panel                         desktop: holds the pill. 991px and below: fixed full-screen layer
      .g-header-overlay [data-navigation-control=toggle]   991px and below: black, fades to 70%
      .g-header-tile                        991px and below: content-height menu (max 100svh), white with sand top band,
                                            sand fade and lavender fade, clip-path wipe
        .g-header-panel-inner [data-lenis-prevent]   scrolls when taller than the screen
          ul.g-header-links                 desktop pill; mobile big link list
            Header Link instances           one per nav item
          .g-header-contact                 mobile menu only: Let's talk business / Say hello
            .g-header-contact-col x2 (.g-header-contact-title + a.g-header-contact-link)
          .g-header-contact                 mobile menu only: Our office
            .g-header-contact-col (title + .g-header-contact-address + phone link)
    .g-header-actions
      .g-header-button > Button (Nav variant)    "Let's talk" on desktop and mobile (smaller at 991px and below)
      button.g-header-burger [data-navigation-control=toggle] > span.g-header-burger-bar x2
```

One list serves desktop and mobile, so a link is added once.

### Header Link

Component `Header Link` (`a6856cc7-c7aa-5cd5-251b-0f4b1ff0037d`), group 2 - Site Navigation.
`li.g-header-item > a.g-header-link > .g-header-dot + .g-header-link-text`. Props: Text, Link.
To add a nav item, open the Header component, duplicate a Header Link and set its props. To remove one, delete it.

### Mode (Preview / Edit)

Header variant `Edit` (`610d063a-119b-e28a-1ef7-be34e2c5bafd`), base renamed `Preview`. Same mechanic as Innocaption.
CSS lives below the Toolkit end line in the first Global Styles embed and is scoped to `.wf-design-mode`, so it only changes the Designer:
the header stops being fixed, the mobile menu content (contact block, menu icon) is laid out under the bar, and each
group gets a dashed outline with a label. The live site always renders like Preview, even if an instance is left on Edit.
The variant prop is "Mode" in the "Config" group. Webflow builds the attribute from group and prop name, so it renders as
`data-wf--header--config-mode="edit"`. The CSS matches that, the older `data-wf--header--mode` / `data-wf--header--variant` names and the
variant class. If the prop is renamed or moved to another group again, add the new attribute name to that selector.

### Props

| Group | Props |
|---|---|
| Button | Button Text, Button Link (desktop and mobile) |
| Mobile menu | Contact 1/2 Title, Email, Link; Office Title, Office Address (multi-line), Office Phone, Office Phone Link |

Nav links are Header Link instances, not Header props.

### States (attributes on `header.g-header`)

| Attribute | Values | Set by |
|---|---|---|
| `data-navigation-status` | not-active / active | burger, Esc, a click on any header link (menu links, contact links, logo, "Let's talk"); closes when resized to 992px+ |
| `data-scrolling-started` | true after 50px | scroll |
| `data-scrolling-direction` | up / down (10px threshold) | scroll |
| `data-theme-nav` | light / dark | section themes (step 3b) |

### Motion and measurements (matched to the old site)

- Scrolling down after 50px hides the bar: logo, pill and actions move up 3em and fade, staggered 0.0667s. Scrolling up brings them back. Actions (Rich, Nov 2026): on iPhone, "Let's talk" and the burger vanished in one frame instead of fading. Cause: their wrapper faded while the Let's talk label and arrows had `will-change: transform` (own layers), and Safari skips the fade then; the old site (baunfire26.webflow.io) has no such layers and fades its nav buttons themselves. Moving only the wrapper then made it jump to the top on fast swipes while the buttons faded (Rich's iPhone video, Nov 24 2026), so Safari would not animate that wrapper at all. Now, at every width, `.g-header-actions` does nothing on scroll, and `.g-header-button` and `.g-header-burger` each move up 3em and fade themselves, exactly like the logo (0.7s signature, 0.1334s delay). The header button's label and arrows have no `will-change` (the hover slide still runs).
- Pill: rgba(0,0,0,.08) with a 10px blur (the only blurred layer in the header). On scroll-down hide (992 and up) the pill fades itself and its wrapper only moves, like the old site: a parent fading would cut the blur for the whole fade, so it popped off and back (Rich, Nov 2026). The logo and actions still fade as wrappers (no blur inside). 991 and below unchanged; frosted rgba(234,233,232,.8) once scrolling starts (dark: rgba(46,45,44,.8)). Links 14px, -2% tracking.
- Desktop link hover and current page: dot slides in and the label shifts right 0.875rem.
- Logo hover: paths jump up 0.25em with a stagger from left to right (mark first, like the old site) and settle with an elastic ease. The old SVG lists its paths right to left with a negative stagger; ours lists them left to right, so the stagger is positive. Keep paths in left-to-right order if the logo SVG is ever replaced.
- Mobile (991px and below), Figma "Mobile navigation" (`3101:113167`, Nov 2026 update, takes precedence over the old site):
  bar padding fluid 24 to 40px top and 24 to 8px bottom. "Let's talk" button (Button Nav variant, fluid: text 14 to 12px, side padding 24 to 16px, gap 8 to 4px, arrow 20 to 11px, hover shift in `hovers.css` the same way)
  turns hairline gray when the menu is open; menu pill 45x33 at rgba(0,0,0,.1) turns lavender with an X. On dark pages the logo and X fade to black while the menu is open (0.7s `neutral`, via a `--g-header-open` 0 to 1 number in `header.css`, so the theme fade still moves them in step); the header's own theme-variable transition has to list `--g-header-open` too, or it overrides this one and the logo snaps). Mobile menu current-page dot slides in from just 0.25em left of its spot (was 3em, Rich, Nov 2026: it came in from too far). Mobile menu links (Rich, Nov 2026): each link is full width and its tap area covers the gaps (the 1.15rem gap became 0.575rem top and bottom padding on `.g-header-link`, list margins adjusted so nothing moves). Tapping a page link keeps the menu open: the dot slides to that link right away (`Transitions.updateNavState`) and the menu closes when the new page comes in (`baunfire:enter`, fired in Barba's beforeEnter), with an 8s fallback. Links Barba won't handle (same-page anchors, new tabs, other sites) close it at once (`header.js`). Before, the menu closed on tap and the old page sat there while the next one loaded, so taps looked ignored. The menu panel always uses the light theme colors (it resets the four theme variables), so the office address stays readable on dark pages, and the scrolled pill background is desktop only, so it no longer shows as a gray box behind the menu links. The tile wipes down (clip-path, 1s)
  and fills the screen: white, sand fading out from the bar to 300px, and lavender at 58% fading up 200px from the bottom (values sampled from the Figma render). Content 96px below the bar, 40px left, 72px bottom.
  Links Avantt 600 28px, 1.2 line height, -4% tracking, 52px apart; the current page gets an 0.55rem lavender dot.
  Full screen on phones (767px and below) only; on tablet the tile is as tall as its content (max the screen) over the 70% black overlay, like before. Contact 96px below the links: two columns 20px apart; titles Graphik 500 with -3% tracking, fluid 16px (393 and below) to 19px at 991;
  emails, address and phone fluid 12px to 14px; 16px between title and text. "Our office" sits 56px under the first row.
  The address is text/secondary (#4D4D4D) at full opacity (Figma). Sizes are `clamp()` on the Webflow classes, not in `header.css`.
  Contact links have the old site's "alt" underline: a 25% underline that wipes out to the right and back in from the left on hover.
  Lenis stops while open.
- All 0.7s on the signature ease unless noted.

## Footer

Webflow component `Footer` (`20254705-98ce-8072-7ebf-f4333056552f`). Layout and type live on the Webflow classes; the link hover is in `assets/css/theme/hovers.css`; logo hover is `Animation.handleLogo()` (`assets/js/site/animation.js`) and the year is `Global.handleCurrentYear()` (`assets/js/site/global.js`). Spacing from Figma (desktop `778:1680`, mobile `792:19976`), behavior from the old site.

### Structure

```
footer.g-footer
  .g-container > .g-footer-inner[data-reveal-group]   desktop: row, space-between, 96 bottom (the 64 top sits on footer.g-footer, so the reveal trigger is where the content starts, Rich, Nov 2026). 991px and below: column-reverse, gap 64, 32 top / 64 bottom (bottom fluid 64 to 96, Figma update `3588:78489` / `3588:78595`, Rich, Nov 2026)
    .g-footer-brand                       desktop: min-height 16rem, logo top, legal bottom. 991px and below: mark, then legal, gap 24
      a.g-footer-logo [data-hover-logo]   full logo (same SVG as the header), 150px wide, hidden at 991px and below
      .g-footer-mark [aria-hidden]        brand mark, 25px, shown at 991px and below only; line-height 0 so the embed's line box doesn't add height
      .g-footer-legal                     gap 24 (16 at 991px and below)
        .g-footer-legal-links             Footer Link instances, gap 16 (12 at 991px and below)
        p.g-footer-copyright              12px, text/secondary; 50% opacity at 991px and below; year in span[data-current-year]
    .g-footer-cols                        desktop: grid 191 / 191 / 191 / auto, gap 24, 736 wide, 8 top. 991px: 4 equal columns. 767px: 185 / 1fr, row gap 48
      .g-footer-col                       title + list, gap 32 (20 at 991px and below)
        .g-h4                             column title
        .g-footer-list                    Footer Link instances, gap 16 (20 at 991px and below)
        .g-footer-list.is-text            plain p.g-footer-text items (Locations), gap 8 at 991px and below
```

### Footer Link

Component `Footer Link` (`72f31f01-33d3-1c0e-e230-f0320a42a191`), group 2 - Site Navigation. `a.g-footer-link > div`. Props: Text, Link.
To add a link, open the Footer component, duplicate a Footer Link and set its props. Locations are plain text: duplicate a `g-footer-text` paragraph.

### Motion

- Links use the old site's "alt" underline (same rule as the header contact links): 25% line that wipes out right and back in from the left.
- The logo uses the shared `[data-hover-logo]` hover (same as the header). `hovers.css` sets `overflow: visible` on `[data-hover-logo] svg` so the jumping paths aren't clipped; any new logo with `data-hover-logo` gets it automatically.
- Reveal (`data-reveal-group` on the old site) and section theme come with steps 3h and 3b.

## Page transitions (Barba)

Old site's transitions, rebuilt in `assets/js/site/transitions.js`; Barba (`@barba/core` 2.10.3) ships in `core.min.js`.

Every page needs, in the body, in this order:

```
Page Transition (component)    div.g-transition [data-transition-panel], fixed full-screen page-colored cover, z 200, hidden in the Designer
Global Styles (component)
Header (component)             outside the container: stays on screen between pages
main.g-main [data-barba="container"] [data-barba-namespace="<page>"]
  sections...
Footer (component)             outside the container (and outside main): stays on screen between pages, does not fade
```

Duplicate an existing page to get this structure. The body gets `data-barba="wrapper"` from JS.

Motion (same as the old site):
- First load: page scrolls to top, blocks mount, the cover hides once fonts are ready (max 1s; CSS releases it after 4s if JS fails). It hides with opacity only and stays in the page (no clicks, `pointer-events: none`), like the old site's transition layer. This is what makes Safari 26 fill the area under its bottom toolbar with the page color instead of showing the page through it (see `decisions.md`); don't hide it with `visibility` or `display`.
- Leave: current page fades out, 0.4s, neutral ease.
- Enter: new page is fixed on top, fades in 0.5s starting at 0.5s; at 0.4s the scroll resets and Lenis restarts, then blocks mount.
- Same-page links use the same fade ("self" transition). `#anchor` links on the current page do not: Barba ignores them (`prevent` option) and they scroll with Lenis. Reduced motion swaps instantly.
- Scroll position on reload (Rich, Nov 21 2026): `RESTORE_ON` at the top of `assets/js/site/transitions.js` lists when the page goes back to where you were (saved in sessionStorage on `pagehide`). Now `['back_forward']`: back/forward returns to your spot, a refresh starts at the top. Add `'reload'` (`['reload', 'back_forward']`) to keep your place on refresh again, or `[]` to always start at the top. Rebuild after changing it.
- Navigation is locked from the click until the next page has mounted (`Transitions.busy`). Clicks in that window are ignored. Barba alone only blocks clicks once the next page has downloaded, so fast clicking used to start several transitions at once (stacked containers, doubled ScrollTriggers, URL not matching the page). Back/forward during the lock reloads the page at the URL you land on, so URL and content always match. Hash-only back/forward never reaches Barba. The lock releases itself after 10s as a safety net.
- Between pages: blocks are unmounted (GSAP context reverted, cleanup functions run), Webflow page id and title sync, Webflow scripts re-init, `w--current` / `aria-current` update on links outside the container (header dot follows). The nav update runs on the click itself (and on back/forward), not in a Barba hook: Barba's hooks wait for the next page to download, which left the dot on the old item for a second or two.

Test page: `/transition-test` (duplicate of Home). Delete it when real inner pages exist.

## Section themes

Section component props (group Theme): **Theme** (`light` / `dark`, default light) and **Background** (`transparent`, `lavender`, `skyblue`, `limegreen`, `cream`, `cream-reversed`; default transparent). They render as `data-theme-section` and `data-bg-section` on the section. The footer is fixed to `light` / `transparent`.

Hidden elements are skipped (Rich, Nov 2026): `site/theme.js` ignores any `[data-theme-section]` with no rendered box (`getClientRects()` empty). The HubSpot success panel (`.g-form-success`, `data-bg-section="lavender"`, `display: none` until a submit) sits inside the form and its ScrollTrigger got a range from its zero-size box (829 to 1597 on Let's Talk), so scrolling there turned the page lavender.

Sections are transparent; whichever section crosses the middle of the screen sets `data-theme-nav` and `data-bg-nav` on `body` (`assets/js/site/theme.js`, one ScrollTrigger per section, `top center` to `bottom center`). The header follows the same theme, except while an element with `data-theme-surface` (`dark` or `light`) is under the middle of the nav bar: then it takes that value (Rich, Nov 2026). Used on the Work Hero Full Bleed media (`data-theme-surface="dark"`), so the logo and links stay white over the dark hero image after the page behind it has turned light. Mark any other full-bleed dark or light media the same way; sections themselves are transparent, so the nav never follows a section's own theme (a short dark section above a light page left a white logo on white, Services, Nov 2026). `header.css` gives `.g-header[data-theme-nav]` its own theme variables. `data-bg-nav` follows the middle of the screen on both. Gaps keep the last theme. On a page change the next page's first section is applied as it fades in.

- `body[data-theme-nav="dark"]` remaps the Theme variables (Global Styles, second embed, below the Toolkit line): surface/page → black, text/primary → white, text/secondary → line-art, border/default → dark-gray. The four theme variables are registered with `@property` in `global.css` and fade themselves over 0.7s (neutral ease) on `body`, so everything using them (page background, inherited text, `text/secondary` paragraphs, `border/default` lines) changes together. Before, only `body` color faded, so paragraphs and borders that set their own color jumped ahead of headings. The header has no color rule of its own: `.g-header` uses text/primary, so the nav logo, links and burger fade with the footer. Don't add a hard color for dark (Global Styles used to set white on `.g-header[data-theme-nav="dark"]`, which made the nav logo jump), and don't give header children their own `color` transition (they would trail the fade).
- The header's dark resting look (white text, translucent pills, lime dot) lives in Global Styles embed 2 so the Designer shows it; the scrolled and menu-open dark states stay in `header.css`.
- Starting theme per page: set the Header's **Theme** prop (group Config) to match the page's first section. It renders as `data-theme-nav` on the header, so the page paints in that theme before any JS and in the Designer (Global Styles embed 2 reads it with `:has()`; light sections reset to light values in the Designer), and `theme.js` copies it to `body` on load. The body color fade is off until after the first mount (`body[data-theme-ready]`), so a dark page never fades in from light.
- In the Designer each section previews its own theme (same variables, scoped to `.wf-design-mode [data-theme-section]`).
- Buttons don't switch automatically: use the White button variant on dark sections.
- `data-bg-nav` drives the background gradients (below).

## Background gradients

Component **Background Gradients**, placed first in the body on every page (outside `main`, so it doesn't fade on page changes). Fixed, behind everything (z -1), no pointer events. Its height is `100lvh` (the screen height with the browser toolbars hidden), not `bottom: 0`, so on phones it doesn't resize when Safari's toolbar hides and shows: the gradients stay put and reach under the bottom toolbar instead of their edge jumping up and down.

Structure: `div.g-gradients > div.g-gradients-layers > div.g-gradient[data-gradient=...]` x5 (`lavender`, `skyblue`, `limegreen`, `cream`, `cream-reversed`), plus `div.g-gradient.is-top[data-gradient=top]` directly in `.g-gradients`. Colors (rgba gradients, see Banding below), height (bottom; `clamp(25rem, 15.6173rem + 38.2044vw, 75%)`: 400px at 393 like the Figma mobile frames, growing with width, capped at 75% of the screen, so desktop is unchanged), fade and the flipped `cream-reversed` (top) are Webflow classes and combos.

Behavior (`assets/css/theme/gradients.css`, matched to the old site), all 0.7s neutral fades:
- Banding (Rich, Nov 2026, designer feedback on the dark purple): the colored gradients are `background-image` gradients (rgba stops of the brand color, same fade as before) instead of a solid color behind a `mask-image`, because browsers dither background gradients but not masks (tested in Chrome: widest single-shade stripe 18px with the mask, 6px as a background gradient). On top, `.g-gradients-layers::after` (`gradients.css`) lays a 64px random noise tile (embedded PNG, about 4KB) at 1% opacity, which leaves only one stripe of 6px; the grain is about 1 shade of 255, invisible. It dims and hides with the layers, so transparent pages get none. The colors are written as rgba on `.g-gradient` and its `is-skyblue`, `is-limegreen`, `is-cream`, `is-cream-reversed` combos (the MCP can't put a variable in a gradient): if a brand color changes, update those five too, like the sand top gradient.
- The gradient matching `body[data-bg-nav]` fades to full; the rest stay at 0.
- Layers sit at 0.7 opacity; 0.5 on limegreen, 1 on cream / cream-reversed, 0 on transparent.
- Lavender on a dark section drops to 0.6.
- Before the first scroll on a light page, the sand top gradient (`.g-gradient.is-top`, `data-gradient="top"`) shows behind the header and fades out once scrolling starts (`body[data-scrolling-started="false"]`). It shows on every light page, including ones whose first section is transparent. It sits outside `.g-gradients-layers` so it is never dimmed. When it fades out it also turns `visibility: hidden` (Webflow combo `.g-gradient.is-top`; `gradients.css` shows it and delays the hide until the 0.7s fade ends), because Safari 26 colors its top bar from fixed layers at the top of the screen, and a sand layer at opacity 0 still counted, leaving the top bar sand after scrolling and on dark pages. Shape from Figma (Rich, Nov 2026): solid sand `#f7efe9` behind the nav (81px mobile to 89px desktop), then fading to clear; the fade ends at 300px on mobile (Figma has a hard edge there; Rich asked for a soft fade) and 494px on desktop (Figma's 405px fade), fluid in between. The old site showed `cream-reversed` here at 70% with its eased mask; `cream-reversed` stays available as a Section Background.

`header.js` now mirrors `data-scrolling-direction` / `data-scrolling-started` onto `body` for this.

## Cursor

Component **Cursor** (group 1 - Page Setup), in every page's body outside `main`, so it survives page changes. Structure: `div.g-cursor[data-cursor] > div.g-cursor-bubble > div.g-cursor-text[data-cursor-text-target]`. Sizes, colors and the hidden resting state (opacity 0) are Webflow classes, matched to the old site.

Usage: add `data-cursor-text="View case study"` (any label) to an element; the bubble shows that label while the mouse is over it. Text bubble only; the old site's image mode was dropped (no use case).

Behavior (`assets/js/site/cursor.js`, `assets/css/theme/cursor.css`):
- Centered on the pointer (Rich, Nov 2026, designer request; was below and to the right): `.g-cursor` has no padding in Webflow and the bubble is shifted -50% / -50% in `theme/cursor.css`, then lifted 0.625rem (`--g-cursor-lift`, Rich, Nov 21 2026) so the pointer's tip sits just under the label instead of over it.
- Follows the mouse with the old site's lag (0.6s power3.out; a 1s lag was tried and reverted, Rich, Nov 2026); snaps instantly with reduced motion.
- Sits fully left of the pointer when half of it would run past the right edge.
- Fades and scales in/out with the old site's timing (0.7s respond ease, 0.4s fade).
- Mouse only: hidden on touch screens, ignores touch and pen input.

Improvements over the old build: the old site hit-tested (`elementFromPoint`) and measured the bubble on every mouse move. This version reacts to `pointerover`, measures the bubble only when its label changes, moves only while the bubble is visible, and hit-tests only while the page scrolls under a still mouse (once per frame, and only on pages that have cursor targets). It hides on link clicks and resets on every page change.

## Reveals

Attributes only, no Webflow classes. Code: `assets/js/site/reveal.js`, `assets/css/theme/reveal.css`. Timings and eases match the old site (expo.out).

Text, `data-reveal`:
- `display`: big heading words rise from a mask, old site's `h-xl` timing (0.8s, signature ease, stagger 0.0675s). Used by the home header h1.
- `words`: heading words slide up from a mask (0.8s, stagger 0.034s).
- `lines`: lines fade up half a line (1.25s, stagger 0.068s).
- `lines-before`: same as `lines`, but in the page intro it starts 1.2s before the heading ends instead of 0.625s (old site's `split-before`, used for the category above a blog post title).
- Group order (Rich, Nov 2026): `data-reveal-order="center"` on a `[data-reveal-group-nested]` list makes its items enter from the middle out, worked out when the reveal plays from where each item actually sits (its first child's box, so carousels that move an inner element still work): the item nearest the center of its `[data-carousel-viewport]` (or the screen) first, then the ones on both sides together, then the next pair, `stagger` apart. Used by Team carousel, whose looped row puts the last card left of the centered first one.
- `fade`: fades up 1em (1.5s, stagger 0.125s between fade elements).
- Above the fold, they play together as the page intro once fonts are ready: display and words at 0.15s on first load (as the loading cover lifts) and 0.1s after a page change (the page mounts 0.4s into the transition, so the heading starts as the new page fades in, same moment as the old site), lines and fades overlapping after them (old site's order). Below the fold, each plays on its own when it scrolls 25% into the screen. Reveals outside the page container (the footer, which stays across page changes) are picked up on every page mount too, so they play again on each page like the old site.

Terms (agreed with Rich, Nov 2026):
- **Item**: one thing that fades up (a child of a group, or of a nested set).
- **Trigger**: the moment an animation starts, when the thing's top crosses the trigger line (75% down the screen by default; `?markers` shows it).
- **Group**: a `data-reveal-group` wrapper. By default the whole group has **one trigger** and its items play in sequence (**stagger**, 0.1s apart).
- **Solo**: a group listed in `SOLO`; each of its items gets **its own trigger**.
- **Set**: inside a solo group, items that share **one trigger** and stagger together (a nested element listed in `TOGETHER`, e.g. `.itc-content`: heading + paragraph).
- **Follow**: an item listed in `FOLLOW` that has no trigger of its own and plays right after the item before it (`.wl-cta` after the last work card).

Groups, `data-reveal-group` on a wrapper: its direct children fade up 4em one after another (1.5s, 100ms apart). Put `data-reveal-group` on an element whose top is where its content starts (no padding-top; use margin or put the padding on a parent), because the trigger is the wrapper's top: padding pushes the content below the trigger line so it animates lower on the screen than other blocks (Rich, Nov 2026, fixed on the footer, Insight Article and Final Thoughts) when the wrapper reaches 75% of the screen (`TRIGGER.start` at the top of `site/reveal.js`, the global trigger for groups and below-the-fold text; Rich tried 70 and went back to 75, Nov 2026).
- Per-item sections (Rich, Nov 2026): groups listed in `SOLO` at the top of `site/reveal.js` (`.home-logo-garden-inner`, `.work-listing-inner`, `.itc-wrap`) don't play as one; each item triggers on its own when it reaches the trigger (75%), so on slow scrolls you still see lower items come in. Items reaching it together (two cards in a row) stagger 0.1s. Nested sets matching `TOGETHER` (`.itc-content`) keep one trigger for their items (observed on the set itself, so it fires at its real position). Items matching `FOLLOW` (`.wl-cta`) don't get their own trigger; they play 0.1s after the item before them (the work button comes in with the last card). Add a section's group selector to `SOLO` to opt it in. Tried for every group first and rejected (felt too slow).
- Per-section trigger: `TRIGGER.overrides` at the top of `site/reveal.js` maps a group selector to its own percent (`.wl-list > *`, `.gil-list > *` and `.gil-head`: 85, so work and insights cards start earlier than the 75% default, Rich, Nov 2026; keys can be any selector the triggered element matches, including items of solo groups). A `data-start` attribute still wins over it.
- Distance: `4em` (and any `em` in `data-distance`) is measured against the group wrapper's font size, so every item moves 64px (Rich, Nov 2026: it was measured against each item, so 56px titles were pushed down 224px; in per-item sections that also made titles trigger 224px late and left empty space).
- Groups already past their trigger when the page loads (e.g. the Work page cards peeking into the hero) join the page intro instead of playing straight away: they start `INTRO.groups` (-0.4325s, with the fades) relative to the end of the heading, 0.1s apart (Rich, Nov 2026: the cards used to play before the hero heading).
- `lines` reveals stay split after they play (SplitText `autoSplit` re-splits them on resize and font load), like words. They used to be reverted to plain text on complete, and the plain text sits about 0.75px left of the split lines (measured on the Secondary Hero paragraph), so the text nudged left right after animating (Rich, Nov 2026). A re-split makes new line elements, so `playText` builds the tween in `onSplit` and `swapTween` swaps the new one into the same timeline spot (or finishes it if the old one had finished). Before, a font loading mid-intro (HubSpot's, on Let's Talk) re-split the Hero Contact Form paragraph and the new lines just showed with no animation (Rich, Nov 2026).
- Markers: add `?markers` to any page URL to see the trigger line (dashed red, with its percent) and a tag at the top of every element waiting to reveal, named `section › element` (numbered when siblings repeat, e.g. `work-listing › wl-card 3`), one color per section. Tags fade once their element has played. `helpers/markers.js`; it only runs when the URL has `?markers`, nothing changes otherwise. Covers the reveal triggers only (not the ellipse draws or the theme switch).
- Reaching the bottom of the page plays everything still waiting that's on screen (Rich, Nov 2026: with the trigger at 70%, the footer is the last thing on the page and on tall screens its top never got above 70%, so it stayed hidden).
- Options on the wrapper: `data-stagger` (ms), `data-distance` (e.g. `2em`), `data-start` (percent of the screen, e.g. `80%`; the old `top 80%` format also works).
- `data-ignore="true"` on a child skips it. `data-reveal-group-nested` on a child (or inside it) staggers that element's children instead, with its own `data-stagger` / `data-distance`.
- A `data-reveal` element inside a group is animated by the group, not on its own.

Improvements over the old build:
- Below-the-fold text reveals now work (the old site only revealed text in the page intro).
- Text is split right before it animates (after fonts load, so line breaks are right). Word reveals (`display`, `words`) stay split afterwards: putting the original text back shifted the words by a pixel or two at the end. Inline word wrappers reflow on resize, and SplitText keeps an `aria-label` on the heading so screen readers read it normally. Line reveals (`lines`) are put back after animating so paragraphs can reflow.
- Scroll reveals use one IntersectionObserver instead of a ScrollTrigger per group, so nothing is recalculated while scrolling.
- Nothing reveals under the loading panel: scroll reveals start once fonts are ready.
- Reduced motion: nothing is hidden or animated.
- Anything already scrolled past is shown finished, not animated (Rich, Nov 2026): at load, and after any jump (reload scroll restore, anchor links), reveals whose bottom is above the screen are set to their end state, so scrolling back up never shows sections animating in. The hero does the same (ellipse and reel shown). Elements on screen after the jump still animate normally.

## Parallax

`data-parallax="trigger"` on an element, optional `data-parallax="target"` inside it (moves instead of the trigger). Code: `assets/js/site/parallax.js`. Same options as the old site:
- `data-parallax-start` / `data-parallax-end`: percent of its own size (default 20 to -20).
- `data-parallax-direction="horizontal"` to move sideways.
- `data-parallax-scroll-start` / `data-parallax-scroll-end`: ScrollTrigger positions (default `top bottom` to `bottom top`, clamped).
- `data-parallax-scrub`: smoothing in seconds (default follows the scroll exactly).
- `data-parallax-disable="mobile|mobileLandscape|tablet"`: off at that size and below.

Improvement: turns off completely with reduced motion (the old site kept it), and switches on or off live if that setting or the screen size changes.

Not ported yet (they belong to specific sections and come with them): prefooter reveal, home header media. Case study hero parallax is in Work Hero Full Bleed.
- The page intro fires `baunfire:intro` on `document` with `{ tl, container }`; `tl.labels.afterHeading` is when the heading finishes. Blocks add their own intro motion to `tl` at offsets from that label (old site's `afterH1` pattern).

## Hero homepage

Section (Class `hero-homepage`, Theme light, Background lavender) > component **Hero Homepage Inner** (group 4 - Section Partials). Figma `3582:74557` desktop, `3582:74621` mobile.

Structure: `.hero-homepage-inner > .hh-ellipse (svg path.hh-ellipse-path), .hh-text > h1.hh-title.g-display[data-reveal=display] (3 x span.hh-line, line 2 .is-indent, line 3 has span.hh-dash) + p.hh-para.g-p-base[data-reveal=lines], Reel`.

Props: Line 1, Line 2, Line 3 Start, Line 3 End (the lavender dash sits between them), Text, Reel Poster, Reel Poster Alt, Reel Loop Video, Reel Video.

Motion (`assets/js/blocks/hero-homepage.js`, old site values; `hh-` = hero home): heading and paragraph via Reveal; ellipse draws from a single point into the full loop (old site's `0% 0%` to `30% 130%`, DrawSVG, 1.75s signature) 1s before the heading ends. `ELLIPSE.start` in `hero-homepage.js` moves where the line starts, as a percent along the path (currently -6, set by Rich; negative values start a little before the old point): 0 = upper left near the nav (old site value), 25 = right top, 30 = right middle, 50 = bottom right, 80 = left beside the paragraph, 85 = left beside the headline; the reel fades up 4rem (1.5s expo.out) at the old fade slot (0.4325s before the heading ends). Reduced motion: ellipse drawn, reel visible, nothing animates. Mobile: ellipse hidden (Figma). Fluid from 393 to 1440: headline 2 to 5rem (`.hh-title.g-display`), line 2 indent 2.125 to 6.875rem, text gap 2 to 3rem, top padding 3.5625 to 6.5625rem, gap to the reel 4 to 7.5rem; reel play button 6 to 7.6875rem; lightbox side padding 1.25 to 3rem.

Background: the Figma hero fades from sand at the top to white to lavender at the bottom. Lavender is the Section Background; the sand is the top gradient (`data-gradient="top"`), which shows behind the header on light pages until the first 50px of scroll (see Background gradients).

## Reel

Component **Reel** (group 3 - Layout Partials), reusable (About will use it). Not a block: the section block that holds it calls `setupReel(reel, baunfire)` from `assets/js/helpers/reel.js` and keeps the returned cleanup. Root `.reel[data-reel]`.

- `button.reel-trigger` (aspect 16:9, mobile 353:282) holding the poster `img`, the ambient `video.is-loop` (muted, loop, `data-src` = Loop Video) and the playhead.
- `dialog.reel-dialog` (native, black, Figma lightbox) > close button + `.reel-frame > video.reel-video` (native controls, `data-src` = Reel Video).
- Props: Poster, Poster Alt, Loop Video, Reel Video (direct MP4 links), Label (button label and cursor text, default "Play reel").

Behavior (`assets/js/helpers/reel.js`, `assets/css/theme/reel.css`):
- Loop loads only after the page has loaded, plays only while on screen and the tab is visible, and never with reduced motion or data saver. The poster shows until it plays.
- Click opens the dialog and starts the reel with sound right away; the video grows from the thumbnail to the frame (1s signature, old mini showreel), background fades to black, close button scales in (0.7s, starting `CLOSE_AT` seconds into the open, set at the top of `helpers/reel.js`; 0.2 now, old site 0.3). Close, Esc or a click on the black area: the full reel stops and hides at once, and the thumbnail itself (with its ambient loop playing) flies from the lightbox back to its place, like the old site's mini showreel, so it lands already playing. Scroll is locked while open. On close the dialog is released right away (closed, scroll unlocked, focus back on the thumbnail) and the fly-back plays on a non-blocking layer (`.reel-dialog[data-closing]`: shown, no pointer events, z 150), so the page is usable immediately like the old site, instead of waiting for the 1s animation. The thumbnail is hidden (`.reel[data-reel-status="open"] .reel-trigger`, opacity 0 so it can still take focus) from the moment the reel opens until the video has landed back on it, so only one rectangle is ever visible. The ambient loop stays on the thumbnail (no fade) through the open and close, so after landing it carries on from its frame instead of flashing the poster first. The full reel starts downloading when the thumbnail is hovered or focused, so it usually has its first frame by the click; the poster is only used on the flying video if it hasn't. The fly-back follows the thumbnail's live position, so scrolling during the close still lands on it; section containment (`contain: paint` from `global.css`) is switched off during the fly-back and restored after.
- Native `dialog`: focus moves to the close button, Tab stays inside, focus returns to the thumbnail on close.
- Hover (mouse only): thumbnail edges inset 0.375em (0.7s respond); close button turns 180 degrees.
- Full reel downloads only when opened.
- `global.css` has a generic `dialog` slide-up animation from the starter; the reel turns it off (`dialog.reel-dialog { animation: none }`) because it moved the whole lightbox 2.5rem during the open and made the reel jump. The lightbox fits the screen height (frame width capped by `100svh`), so opening it never scrolls the page. The video is centered on the screen: `.reel-dialog-inner` has 4.5rem bottom padding to balance the close button row above the video (2.5rem button + 2rem gap), the dialog has 1rem top and bottom padding, and the width cap is `min(80rem, (100svh - 11rem) * 16 / 9)`, so the close button always stays at least 1rem from the top.

## Title

Component **Title** (`898bcbcb-c84c-8f6e-630e-1b200698b704`, group 3 - Layout Partials). The site's repeated section heading: one rich text prop, so editors can put italic or lavender words anywhere. Use the plain **Heading** component for single-style headings.

Structure: `div.g-title > div.w-richtext > h2`. The tag comes from the block type in the rich text toolbar: always set it to **Heading 2** (or 3). Webflow can't put rich text inside a heading tag, so the heading lives inside the wrappers; the divs don't matter for SEO, the `h2` does. In the Designer a Title block that isn't a heading gets a red dashed outline as a reminder (live site unaffected).

- Variants (Rich, Nov 2026): **H2** (base, the repeated section heading) and **Display** (`9c319115-84ab-55ef-c731-74971c6f44cf`, Display type tokens: Avantt 800, 80 to 36px, uppercase; used by the Footer CTA). The rich text block is still Heading 2.
- H2 is one style only (Rich, Nov 2026: the pattern repeats across the site). Sans Avantt 600 and serif italic both 56px desktop to 32px mobile; tracking -4%. Fluid 393 to 1440:
  - `.g-title` font-size `clamp(2rem, 1.437rem + 2.2923vw, 3.5rem)`, line-height `clamp(2.4rem, 1.9871rem + 1.681vw, 3.5rem)` (100% on desktop, 120% on mobile), letter-spacing -0.04em.
  - `em`: GT Super Text italic 400, same size.
  - `strong` turns lavender at the heading's own weight (used for the dash).
- The rules for the tags inside (reset, `em`, `strong`, the Designer outline) live in Global Styles embed 2 so the Designer shows them; the API can't style tags inside rich text from the Style panel.
- Reveal: put `data-reveal` or `data-reveal-group` on a wrapper around the Title.

## Home logo garden

Section (Class `home-logo-garden`, Theme light, Background cream, Top Base 7.5rem, Bottom 2xl 6rem) > component **Home Logo Garden Inner** (`45297cec-7350-b4c6-4d0c-beaa9d28957b`, group 4 - Section Partials). Figma `3582:75216` desktop, `3582:75496` mobile. Cream triggers the sand gradient (Figma note).

Structure: `.home-logo-garden-inner[data-reveal-group] > .hlg-title > Title` + collection list `.hlg-logos > .hlg-list > .hlg-item > img.hlg-logo`.

- Prop: Title (rich text, bound to the Title's Text).
- Logos come from the **Client Logos** CMS collection (`6aee495ae946d13b1aa4e6ba`): Name (alt text) and Logo (SVG, black, 44px tall with the mark already balanced inside, so no size field). Which logos show, and their order, is picked on the component (collection list set to Select items), not with CMS fields.
- Spacing: inner padding fluid 0 to 2.5rem top and 0 to 1.5rem bottom (with the spacers: 120 / 96 at 393, 160 / 120 at 1440 like Figma). Gap fluid 3rem to 4rem. Title max 48.1875rem, centered.
- Grid (Rich, Nov 2026): 6 columns on desktop, 4 at 991 and below (tablets and large phones), 3 at 479 and below (phones); flex wrap, centered, so a short last row sits in the middle (Clients' 18 logos leave 2 in the last row of 4). Cells `min(9.1875rem, 100% / columns)` wide, column gap `max(0px, (100% - columns x 9.1875rem) / (columns - 1))` (each minus 0.1px against rounding), so full rows still run edge to edge like the old grid and cells shrink instead of overflowing on narrow screens. Width and row height are one fluid clamp each across 393 to 1440, so tablets aren't cramped: list max width 19.3125rem (309px, Figma mobile) to 75rem (`clamp(19.3125rem, -1.5903rem + 85.1003vw, 75rem)`, about 628px at 768 and 818px at 991), row height 4.5rem to 9.1875rem (`clamp(4.5rem, 2.7405rem + 7.1633vw, 9.1875rem)`, square cells at 1440).
- Logos: fluid height, 26px at 393 to 44px (the SVGs' height) at 1440: `clamp(1.625rem, 1.2027rem + 1.7192vw, 2.75rem)`. Width auto, max 100% of the cell, `object-fit: contain`. No repo CSS.
- Static: no cycling (Figma note). Logos invert to white (`saturate(0%) invert(100%)`, 0.7s neutral fade) whenever the page switches to a dark theme (`body[data-theme-nav="dark"]`), like the old site, so they stay visible while a dark section like Work listing takes over (`assets/css/blocks/home-logo-garden.css`).
- **No Title** variant (`4d20c305-9583-c470-2ca5-aad95445d49d`, Clients page, Figma `3628:89837` desktop / `3628:90055` mobile, Rich, Nov 2026): hides `.hlg-title`; inner padding top 0 to 2rem, bottom 6 to 7.5rem (fluid). Same grid (6 columns, 3 at 767), 18 logos in Figma, so the Clients instance needs 18 picked in Logos. On Clients the Section is Theme light, Background lavender, Top and Bottom None, named "Home Logo Garden (Clients)", right after the Secondary Hero.
- Right after a Secondary Hero (Clients): like About's Images Marquee, 992 and up it is pulled up into the hero so the first logo row starts at about 75% of the screen (`section.secondary-hero + section.home-logo-garden` in `blocks/home-logo-garden.css`), so the logos join the page intro (see Motion below). Home is unaffected (its hero isn't a Secondary Hero).
- Motion (Rich, Nov 2026, Home and Clients): the title still fades up 4em with Reveal at 75% (`SOLO`). The logos are taken over by `blocks/home-logo-garden.js` (it marks `.hlg-logos` `data-ignore="true"` so Reveal skips it, and removes the inner's `data-reveal-group` when nothing else in it is visible, as in No Title where Webflow doesn't render the title: otherwise Reveal hid the whole inner until it reached 75% of the screen) and come in row by row: rows are found from the items' positions (6 per row on desktop, 3 at 767), 1.5s `expo.out`. One trigger for the whole `.hlg-logos` wall (Rich, Nov 2026), rows staggered 0.1s. Right under a Secondary Hero and on screen at load (Clients desktop) it joins the page intro at the Images Marquee's moment (`INTRO.fade`, `helpers/intro.js`), rows rising 1em like the marquee. Everywhere else (Home) the rows rise 4em like other reveals and play when the wall's top reaches 75% of the screen (a ScrollTrigger, measured after layout settles; an on-load position check had Home's rows play during the intro while still off screen, so they looked like they never moved). Reduced motion: shown at once.

## Work listing

Section (Class `work-listing`, Theme dark, Background lavender for the purple/black gradient, Top and Bottom None) > component **Work Listing Inner** (`7a2ec6fe-4582-7573-6764-1af26e88f2b7`, group 4 - Section Partials). Figma `3582:74709` desktop, `3582:74809` mobile.

Structure: `.work-listing-inner[data-reveal-group] > .wl-head > Title` + collection list `.wl-list[data-reveal-group-nested] > item > a.wl-card.g-card[data-cursor-text="View case study"] > (.wl-media.g-card-media > img.wl-image + video.wl-video[data-hover-video]) + .wl-text > (h3.wl-name.g-h2 + p.wl-desc.g-p-base) + .wl-link` + `.wl-cta > Button (White)`.

- Props: Title (rich text), Button Text, Button Link (default /work), Items (Featured Works, selected items).
- Variants: **Base** (Home: title, 5 cards, button) and **Listing** (`4c48ca1f-7221-d325-fa9d-a16182d72034`, Work page, Figma `2928:82934` desktop / `2928:82999` mobile, Rich, Nov 2026): hides `.wl-head` and `.wl-cta` and drops the inner's top padding; same grid, card shapes, row gaps and bottom padding. 992 and up the section is pulled up into the Secondary Hero exactly like the About page's Images Marquee, so the first card row starts at about 75% of the screen (`section.work-listing:has([data-wf--work-listing-inner--variant="listing-show-all"])`, `margin-top: calc(-1 * min(100svh, 60rem) * 0.1856)` in `blocks/work-listing.css`; measured 76% at 1024 to 1920 wide). 991 and below the cards start right under the hero (Figma mobile). The first cards are past the reveal trigger on load, so they join the page intro and come in after the hero heading.
- **Work** CMS collection (`6aee6769fdb817d44cf6a784`, item pages at /work/slug): Name, Thumbnail (image + alt), Date Published (own date field, sets the order), Short Description, Hover Video (optional direct MP4 link). Home shows the 5 newest (Sort Date Published newest first, Limit 5). 5 placeholder items for now; the first has a test hover video.
- Layout: 2 columns, 40px apart; one column at 767px and below. Card shapes by position, repeating every 5: 5:4, 16:9, 3:2 (full width), 16:9, 5:4 (`assets/css/blocks/work-listing.css`, Webflow classes can't target nth items). Default 16:9 on `.wl-media`.
- Fluid 393 to 1440: top padding 64 to 160, title to cards 64 to 160, rows 96 to 120, image to text 24 to 32, name to description 16 to 24, cards to button 120 to 160, bottom padding 120 to 160. Name uses the H2 size (28 to 40), description body text in text/secondary, text max 32.4375rem.
- Mouse: whole card is the link, cursor bubble "View case study", image edges inset 0.375em when the card is hovered (`.g-card-media` in `hovers.css`, shared with future cards), hover video plays only while the thumbnail itself is hovered. Touch: the underlined "View case study" line shows (hidden for mouse users), hover videos autoplay while on screen (old site behaviour), not with data saver.
- Motion: the title reveals at 75% and each card on its own at 85% of the screen (`TRIGGER.overrides` in `site/reveal.js`), the button comes in 0.1s after the last card (`SOLO` in `site/reveal.js`, Rich, Nov 2026; was one group like the old site, so lower cards finished before they were seen).
- The button is the White variant. When the page theme turns light (the next light section passes the middle of the screen), White buttons switch to the Black look (black background, white text, lime arrow) over 0.7s so they don't vanish on the white page, and switch back on dark (`hovers.css`, `body[data-theme-nav="light"]`). Applies to every White button on the site. The reverse too (Rich, Nov 2026): Black buttons (base variant, `.g-btn` without a variant class) switch to the White look (white background, black text, lavender arrow) when the theme turns dark, and back on light. The Nav button is untouched. Only the arrows (`.g-btn-icon`, own color) transition color; the label inherits the button color and has no color transition of its own (Rich, Nov 2026: a second transition on the inherited color restarted every frame and made the text lag behind the background). **Lavender** variant (`42cb6872-5616-d177-c41a-040a4f77878c`, Harvey, Nov 18 2026, Figma career page Apply button): brand/lavender background, black text and black arrows, same hover as the others; it keeps its look on light and dark sections (the theme swaps above only touch White and the base Black).

## Accordion

Component **Accordion Item** (`e2a7b992-6dcb-72ab-9566-5845de7d0f4b`, group 3 - Layout Partials), reusable (the FAQ section will use it). Put several inside any element with `data-accordion` (`single` = one open at a time: opening a row closes the others; any other value = independent rows). On the site every accordion starts closed and any row can be closed again (Rich, Nov 2026); the Open prop only affects the Designer; behavior is `assets/js/site/accordion.js` (module `Accordion`), state CSS is `assets/css/theme/accordion.css`.

Structure: `div.g-accordion-item[data-accordion-item][data-accordion-open] > h3.g-accordion-heading > button.g-accordion-toggle[data-accordion-toggle] > (div.g-accordion-title.g-h3 + span.g-accordion-icon > svg)` + `div.g-accordion-panel[data-accordion-panel] > .g-accordion-clip > .g-accordion-body > p.g-accordion-text.g-p-sm`.

- Props: Title, Body (text), Open (Settings; Designer only, the site ignores it and starts every row closed).
- JS adds the ARIA wiring (ids, `aria-controls`, `aria-expanded`, `role="region"`), makes closed panels `inert` so keyboard users can't tab into hidden text, and lets Arrow Up/Down, Home and End move between rows. Cleanup on page change.
- Motion (old site FAQ accordion): height opens with grid rows 0fr to 1fr over 0.7s `signature`, the body fades and slides down 1rem into place, the chevron flips (lavender closed, `neutral/line-art` gray open). No animation on page load or with reduced motion.
- The Designer shows every row open (the collapsed state comes from the repo CSS), so editors can see and edit all text. Because of that, Accordion with media rows sit closer in the Designer only (24px, 16px on mobile, from Global Styles embed 2); the site uses 32px.
- Desktop: chevron next to the title. 767px and below: full-width rows, chevron on the right, hairline dividers (none under the last row). Row spacing belongs to the section using the rows (Accordion with media: 32px).
- The title renders as a `div` inside the button (Webflow's Text Block can't be a `span`); browsers handle it and the button still announces the title.

Optional `data-accordion-query` on the `[data-accordion]` root (a media query, e.g. `(max-width: 767px)`): the accordion only runs while it matches. Outside it, the module removes its state and ARIA (`data-accordion-status`, `aria-expanded`, `inert`, ...) and the block CSS shows every panel. The toggles also get `disabled` and `role="none"` there (Harvey, Nov 2026), so keyboard and screen reader users don't meet buttons that do nothing; the title is read as plain heading text. Both come off again when the query matches. Used by Carousel cards and Text items with media.

## Accordion with media

Section (Class `accordion-with-media`, Theme light, Background lavender for the bottom glow, Top and Bottom None) > component **Accordion With Media Inner** (`cb81766b-bc98-a385-0bb7-3b9171a4a9ad`, group 4 - Section Partials). Figma `3585:76256` desktop (open state `3585:76584`), `3585:76289` mobile. Home 5, "Partner with us your way".

Structure: `.accordion-with-media-inner > .awm-content[data-reveal-group] > (.awm-head[data-reveal-group-nested] > Title + p.awm-intro.g-p-base) + (.awm-media > .awm-frame > img.awm-image + video.awm-video[data-autoplay-video]) + (.awm-list[data-accordion="single"] > slot Items with Accordion Media Items) + (.awm-cta > Button (Black))`. The button is the last grid row (full width) on desktop.

Rows: component **Accordion Media Item** (`d69470d0-4ff4-b400-814b-e84bd05b4016`, group 4 - Section Partials), a copy of Accordion Item (title and body only).

- One shared media for the whole block (Rich, Nov 2026; it used to be one per row with a crossfade): Inner props Image + Image Alt + Video (optional direct MP4) on the frame. Row props: Title, Body, Open. Other Inner props: Title (rich text), Paragraph, Button Text, Button Link (default /lets-talk).
- Layout: desktop grid 408 / 488px columns inside 1062px, the frame spans the text and rows and starts 96px lower. 991px and below: one column, title and intro centered, then the frame, rows, button. Frame 4:5 on desktop, 5:4 on tablet and mobile (cover crop). The Designer shows the same layout (the old Designer-only row thumbnails are gone).
- Fluid 393 to 1440: top/bottom padding 120 to 160, title to intro 32 to 48, intro to rows and content to button 64 to 96.
- Rows fill the 408px column (`.awm-list` stretches them). Spacing sits on the rows (`.g-accordion-item.awm-item`: 32px, none on the first) because the slot can add a wrapper that swallows the list's gap; the list reveals as one block (Rich, Nov 2026: the slot's `data-reveal-group-nested` was removed, the row-by-row stagger felt cheap). Desktop: 64px between the head and the list (`.awm-list` margin-top 4rem). `.awm-content` has no row gap and rows `auto minmax(0, 1fr) auto`, so the frame's extra height (it spans rows 1 and 2) goes to row 2 instead of stretching the head row; without it the gap was about 135px. List-to-button space is `.awm-cta` margin-top, fluid 64 to 96px. 991px and below: the grid row gap (64 to 96px) as before.
- Video: optional, loops muted over the image while the frame is on screen, not with reduced motion or data saver, fades in once playing (global `Media` module, `data-autoplay-video`). No block JS or CSS (`blocks/accordion-with-media.*` removed); the rows use the shared accordion (`site/accordion.js`).
- Motion: one reveal group for the whole content: title then intro, the frame, the list of rows as one block, and the button.

## Text items with media

Section (Class `text-items-with-media`, Theme light, Background cream for the sand glow at the bottom, Top and Bottom None, named "Text Items With Media") > component **Text Items With Media Inner** (`1807724b-83aa-df83-5926-43c41dba27da`, group 4 - Section Partials). Its slot **Items** holds **Text Items With Media Item** rows (`9fc0e609-90ec-5671-e580-60e658519e3d`, a copy of Accordion Item). Figma `3590:81458` desktop, `3590:81493` mobile. About, "Elevating brands at every touchpoint", placed before the Footer CTA.

Structure: `.text-items-with-media-inner > .tiwm-content[data-reveal-group] > (.tiwm-head > Title) + (.tiwm-media > .tiwm-frame > img.tiwm-image + video.tiwm-video[data-autoplay-video]) + (.tiwm-list[data-accordion="single"][data-accordion-query="(max-width: 767px)"] > slot.tiwm-grid Items) + (.tiwm-cta > Button (Black))`.

Row: `.g-accordion-item.tiwm-item > h3 > button.g-accordion-toggle.tiwm-toggle > (.g-accordion-title.g-h3 + .g-accordion-icon.tiwm-icon)` + panel > clip > `.g-accordion-body.tiwm-body > p.g-accordion-text.g-p-sm`.

- Inner props: Title (rich text, Heading 2, line break after "brands", "every" italic), Image + Image Alt + Video (optional direct MP4, loops muted over the image like Accordion with media), Button Text (default "View services"), Button Link (default /services). Row props: Title, Body, Open (Designer only).
- One grid of 2 columns (Harvey, Nov 2026; was two column slots): rows fill left to right, so the order is Strategy, Messaging, Branding, SEO & AEO, Websites, Digital marketing, and mobile follows that order (Figma mobile lists the left column first; Harvey is fine with the change). Rows in the same grid row line up at the top. The slot itself carries the grid (`slot.tiwm-grid`), so the slot wrapper doesn't break it. Slot name set with `set_display_name` on the slot element (`update_prop` refuses slot props).
- Layout 992 and up: grid `minmax(0, 41.5fr) minmax(0, 32.3fr)`, 6rem apart (664 / 517px at 1440 like Figma); the frame (4:5) spans the title and list rows and starts 10rem lower; rows `auto minmax(0, 1fr) auto` so the frame's height doesn't stretch the title row. Rows in a grid of two 18.75rem columns, 4rem apart. 991 and below: one column, title centered, frame 5:4, then the rows (still two columns, open) and the button. 767 and below: one column of accordion rows.
- Fluid 393 to 1440: padding 120 to 160, title to rows 64 to 120 (`.tiwm-list` margin-top, desktop only), rows to button 64 to 96 (`.tiwm-cta` margin-top on desktop, the grid gap below 992).
- Rows (Webflow combos, so the Designer matches): 768 and up always open, no chevron, `cursor: default`, heading to paragraph 1.5rem, 1rem padding under each row plus the 1.5rem grid row gap (40px like Figma), no dividers. 767 and below: the shared accordion look (chevron right, hairline dividers, none under the last row, 2rem padding, 2rem grid gap, closed at start, one open at a time). `blocks/text-items-with-media.css` only opens the panels on 768 and up (the accordion state CSS would collapse them).
- Motion (same as Accordion with media, Harvey, Nov 2026): one reveal group for the whole content: title, frame, the rows as one block, then the button. No block JS.

## Content feature

Section (Class `content-feature`, Theme dark, Background lavender for the bottom glow, Top and Bottom None, named "Content Feature") > component **Content Feature Inner** (`b925458e-6043-881d-bb1a-4f09b19cafdf`, group 4 - Section Partials), its **Items** slot holds **Content Feature Item** rows (`29bba839-766a-28ba-cd60-f3e981078e36`), and each row's **Points** slot holds **Content Feature Point** instances (`aa64e721-b176-589c-27e6-df468765ddb1`). Figma `3620:84724` desktop, `3620:84937` mobile. About, "Our proven process" (placed by Harvey).

Structure: `.content-feature-inner > (.cf-head[data-reveal-group] > Title + p.cf-intro.g-p-base) + slot.cf-list[data-reveal-group] Items`.

Row: `.cf-item[data-reveal-group-nested] > (.cf-media > .cf-frame > img.cf-image + video.cf-video[data-autoplay-video] + div.cf-lottie[data-lottie-src][aria-hidden]) + (.cf-text > (.cf-body > (.cf-heading > p.cf-number.g-h4 + h3.cf-title.g-h2) + div.cf-lead.g-h3 > (div.cf-lead-accent + div)) + slot.cf-points.g-p-base[role=list] Points > Content Feature Point (div.cf-point[role=listitem], text bound to its Text prop))`.

- Inner props: Title (rich text, Heading 2, "proven" italic), Paragraph.
- Row props: Number, Title, Lead (lavender line), Text (white, always on its own line under the lead; Figma's Strategy row runs them together, the other five break), Image + Image Alt, Video (direct MP4), Lottie (link to the JSON).
- Asset type is the row's **variant** (Harvey, Nov 2026): **Image** (base), **Video** (`a2482780-b9f5-9330-79ad-d28f837c0084`, shows the video over the image, which is its poster; global Media module plays it muted in a loop while on screen) and **Lottie** (`710778f6-4967-7e01-cc3c-afce46807030`, hides the image, shows `.cf-lottie`). Variant styles do the showing and hiding, so the Designer matches. The Lottie field is bound to `data-lottie-src`.
- Points are a slot (Harvey, Nov 2026), so a row can have any number: add Content Feature Point instances and set their Text. Each is a text block with `role="listitem"` inside the slot's `role="list"` (not `ul`/`li`, Harvey's call; screen readers still announce a list). Was a `ul` with four fixed Point props.
- Layout 992 and up: grid `minmax(0, 32.5fr) minmax(0, 39.25fr)` (520 / 628px at 1440), gap 64 to 132px fluid; text left, media right; even rows swap through `grid-template-areas` on `.cf-item:nth-child(even)` (Webflow pseudo style), so editors never pick a side. Rows mirror exactly (Figma's media-left rows sit 36px off). Text starts 7.5rem below the media top. Media frame square, the asset contained in it. Below 992: one column up to 40rem, centered, media on top (frame 4:3), text under. Points in 2 columns (filled top to bottom, 4rem apart) down to 768, one column below.
- Fluid 393 to 1440: padding top 120 to 160, bottom 120 to 96 (Figma), head to rows 96 to 120, rows 120 apart at every size (`.cf-list` row gap `space/3xl`, 7.5rem; Harvey, Nov 19 2026, was 96), number to title 8 to 16, heading to lead 32 to 56, lead to divider 32 to 64, divider to points 24 to 32. Divider `border/default` (dark gray on the dark theme). Intro max 35.1875rem.
- Media size (designer, Nov 19 2026): on desktop (992 and up) the media (`.cf-image`, `.cf-video` and `.cf-lottie`, Webflow class styles) is 70% of the square frame, centered (`left`/`top` 15%), so every asset type is 30% smaller; 991 and below it fills the 4:3 frame. Was Lottie only; Harvey extended it to all media types. The light variant (Services) keeps its media full width at its own ratio (Shared styles).
- Lottie (`blocks/content-feature.js`): only rows whose `.cf-lottie` is displayed (Lottie variant) and has a link load anything. lottie-web 5.12.2 light build (SVG renderer) comes from jsDelivr, once per visit, only on pages with a Lottie row. Each animation loops (Harvey, Nov 18 2026; was play once and hold): it starts from frame 0 when 25% of it is on screen, pauses when it leaves the screen completely, and starts again from frame 0 the next time it comes back. It also pauses while the tab is hidden and resumes when the tab returns. Playback is driven by a single playing flag, so it always restarts on entry (the old play-once flag stayed set if the row never fully left the screen, which is why it sometimes didn't play). Reduced motion: shows the last frame, no playback. Animations are destroyed on page change.
- Motion: head reveals as one group; `.cf-list` is in `SOLO` and `.cf-item` in `TOGETHER` (`site/reveal.js`), so each row triggers on its own and its media and text stagger 0.1s.
- Light variant (Services, Nov 19, 2026): same components in a Section with Theme light, Background cream, Top and Bottom None, named "Content Feature (Services)", after the Secondary Hero. Figma `3620:89066` desktop, `3620:88955` mobile. Title "Every design starts with strategy. / Every strategy ends with results." ("ends with results" italic), Paragraph empty (the intro hides), each row's Lead empty with its copy in Paragraph (gray, `text/secondary`). Styles are keyed on `[data-theme-section="light"]` at the end of the "Shared styles" embed in Global Styles (Harvey, Nov 19 2026; was its own embed), no repo CSS: padding top 64 to 120, bottom 120 to 160, head to rows 64 to 160, rows 96 to 240 apart, text 4rem below the media top on desktop, media to text 32 below 992, head left-aligned at 767 and below. Right after a Secondary Hero (Services), 992 and up the section is pulled up into the hero like About's Images Marquee, so the title starts at about 75% of the screen (`section.secondary-hero + section.content-feature`, `margin-top: calc(-1 * min(100svh, 60rem) * 0.1856 - top padding)` in `blocks/content-feature.css`; Rich, Nov 2026, replaces the short-lived Simple Centered Text block). In that same spot only, `blocks/content-feature.js` (`helpers/under-hero.js`) swaps `.cf-head` from `data-reveal-group` to `data-reveal="fade"` before Reveal mounts, so the title fades up with the page intro exactly like the Images Marquee; About's dark Content Feature keeps the group reveal. Media keeps each image's own ratio (Harvey, Nov 19 2026; was one fixed 3:2 frame): the frame has no aspect ratio, the image sits in the flow at full width with auto height, a video covers the image (its poster) and a Lottie gets a 3:2 box. Full width at every size, so the 70% desktop media size of the dark version does not apply. Rows: Strategy, Branding, Websites, Messaging, SEO & AIO, Digital marketing, on Image with the Figma image frames exported at 2x (assets `services-*.jpeg`, alt text on the asset, row Image Alt left on inherit). The exports keep Figma's frame ratios (Strategy and Messaging 5:4, Websites taller, the rest 3:2), so nothing is cropped.

## Client listing

Section (Class `client-listing`, Theme light, Background cream, Top and Bottom None, named "Client Listing") > component **Client Listing Inner** (`61056bdf-1d8a-8553-7670-b792c579d172`, group 4 - Section Partials). Figma `3628:90564` desktop, `3628:90758` mobile. Clients page, after Home Logo Garden (Nov 19, 2026).

Structure: `.client-listing-inner > (.cli-head[data-reveal-group] > (.cli-intro > (.cli-icon > Globe + p.cli-eyebrow.g-eyebrow) + Title) + nav.cli-nav[aria-label="Client categories"] > slot.cli-links Links) + slot.cli-list[data-reveal-group] Items`.

- Inner props: Eyebrow, Title (rich text, Heading 2, "every stage" italic; shared Title size, 28px on mobile where Figma has 32, Harvey's call).
- **Client Listing Link** (`7efa1dbd-83a1-5273-feaf-80e1bf1663fe`): `a.cli-link.g-p-sm` pill, props Text and Link (`#` plus the row ID, e.g. `#start-ups`). Black 10% fill, 2px backdrop blur, 16% on hover. The global anchor handler (`site/global.js` > handleAnchorLinks) scrolls with Lenis (offset -100), so no block JS. Not sticky (Figma note). One row on desktop, wraps centered on mobile.
- **Client Listing Item** (`743f3559-d3df-5935-42d3-58c2ec76ad32`): `.cli-item[data-reveal-group-nested]` with its DOM id bound to the **ID** prop (jump target), `.cli-media > img.cli-image` (Image + Image Alt props, lazy, full width at its own ratio, radius base) and `.cli-text > (.cli-body > h3.cli-title.g-h2 + p.cli-para.g-h3) + slot.cli-clients.g-p-base[role=list] Clients`. Props: ID, Title, Paragraph, Image, Image Alt.
- **Client Listing Client** (`0263a4ef-92df-dfd5-1508-749e2e1cd275`): `div.cli-client[role=listitem]`, text bound to its Text prop. Plain text the editors type (Harvey, no links). Names flow top to bottom in 2 columns (`column-count`, max 25.25rem, 1.5rem gap).
- Layout 992 and up: same grid as Content feature (`minmax(0, 32.5fr) minmax(0, 39.25fr)`, 520 / 628 at 1440), text left and image right on every row (no alternating), text 4rem below the image top. Below 992: one column up to 40rem, image on top, text 2rem under it. Images keep their own ratio at every size (Harvey; Figma mobile crops to 3:2).
- Fluid 393 to 1440: section padding 120 to 160 top and bottom, head to rows 64 to 120, icon block to title 40 to 64, title to pills 40 to 72, rows 96 to 192 apart, title to paragraph 32 to 56, paragraph to divider 32 to 64, divider (`border/default`) to names 24 to 32, names 0 to 4 apart. Eyebrow 1rem under the globe.
- Background cream gives the sand fade at the bottom only (Harvey; Figma also has one at the top).
- Motion: head reveals as one group; `.cli-list` is in `SOLO` and `.cli-item` in `TOGETHER` (`site/reveal.js`), so each row triggers on its own and its image and text stagger.

## Carousel controls

Shared arrows and dots for carousels (Harvey, Nov 2026; were `cic-*` classes in Carousel icon cards, renamed in Webflow so both carousels use them). Webflow classes: `g-carousel-controls` (hidden until the script sets `data-carousel-scrollable` on the section), `g-carousel-arrows`, `g-carousel-arrow` (56px circle; the icon embed `g-carousel-arrow-icon` holds two copies of the arrow for the hover slide), `g-carousel-dots`, `g-carousel-dot` (16 x 2px dash, 26px hit area). Behavior CSS in `assets/css/theme/carousel-controls.css`: arrow hover and focus slide (0.7s signature, crossfade only with reduced motion), disabled ghost look, active dot. Light sections: black arrow with lime icon, ghost white with line-art border, active dot black. Dark sections (`[data-theme-section="dark"]`, from Figma's Team carousel): transparent arrow with lavender ring and white icon, ghost white 10% with a faint icon, active dot lavender. The dark look only applies while the page theme is dark (`body:not([data-theme-nav="light"])`): when the next light section turns the page white, the controls fade to the light look (black arrow, lime icon, black active dot) instead of white icons on white (Rich, Nov 2026). Blocks build the dots with class `g-carousel-dot`.

## Team carousel

Section (Class `team-carousel`, Theme dark, Background lavender, Top and Bottom None, named "Team Carousel") > component **Team Carousel Inner** (`9bdc0dd9-79f5-97ad-386d-ba4ca29b30fc`, group 4 - Section Partials). Figma `3590:80811` desktop, `3590:81130` mobile. About, "Leadership shaping what's next", after Text Items With Media.

Structure: `.team-carousel-inner > (.tc-head[data-reveal-group] > Globe + Title) + (.tc-main[data-reveal-group][role=region][aria-roledescription=carousel][aria-label=Leadership] > (.tc-viewport[data-carousel-viewport] > Collection List > .tc-track[data-carousel-track][data-reveal-group-nested] > .tc-item > figure.tc-card > (.tc-media > img.tc-photo) + figcaption.tc-caption > (.tc-name-row > h3.tc-name.g-h3 + a.tc-linkedin > embed svg) + p.tc-role.g-p-base) + Carousel controls)`.

- **Team Members** CMS collection (`6afc4e6d312a56da2e95ce4a`, /team/slug): Name, Role, Photo (4:5 cover; alt = Name), LinkedIn (optional link; the icon hides when empty: `blocks/team-carousel.css` hides `.tc-linkedin` without a real href, or set conditional visibility in the Designer), Order (number, sort ascending; Order 1 starts centered). Seeded: Juan Sanchez 1, Lily Yang 2, Catherine Erath 3, Jenny Thoi 4 (no photos yet).
- Collection List built and bound on the About page, then moved into `.tc-viewport` in the Designer (the MCP can't bind CMS fields inside a component).
- Inner prop: Title (rich text, Heading 2, line break after "Leadership", "shaping" italic).
- Layout: the viewport bleeds to both screen edges (`margin: 0 calc(50% - 50vw)`), cards 271 to 411px wide (fluid), 21 to 32px apart, photo 4:5 with a sand background while empty. Mobile text uses the system sizes (name `g-h3` 20 to 28, role 14 to 16) instead of Figma's scaled-down mobile frame.
- Fluid 393 to 1440: padding 120 to 160, Globe to Title 32 to 56, head to cards 64 to 120, cards to controls 48 to 96, photo to caption 16 to 24, name to role 8 to 16.
- Behavior (`blocks/team-carousel.js` on `helpers/loop-carousel.js` + `helpers/loop-slider.js`, Harvey, Nov 2026: looped; the dots and arrows moved into `loop-carousel.js` on Nov 20 2026 so Work Carousel Centered shares them): an endless row, every stop centers a card and the first card starts centered with the last card on its left. Each card is moved on its own (its `figure` gets a wrapped `x`, so the reveal can still animate the `.tc-item`), so the row never jumps when it wraps. If the cards don't fill the screen plus one card on each side, the script appends copies of the whole set (`data-loop-clone`, `aria-hidden`, `inert`, ids removed; 8 cards for 4 people at 1440, none on phones) and adds more on resize when needed. Drag with the same throw and snap feel as the other carousels (Draggable on a proxy, track as trigger), arrows move one card either way and are never disabled (1.2s `respond`, same as the Carousel image cards tab jump, Rich, Nov 2026; was 0.4s signature; instant with reduced motion). One dot per person (Rich, Nov 2026; were pages, one per screenful, which showed only 2 dots); the centered card's dot is active, and a dot jumps the shortest way round to its card. Focus inside a card brings it to center. Re-measures on resize, removes the copies on page change.
- Designer: the cards show as a grid (3 columns, 2 at 991, 1 at 767) from the "Designer styles" embed in Global Styles (all Designer-only CSS lives there; Harvey, Nov 19 2026), so editors see every person.
- Motion: head reveals as one group, then the cards enter from the centered card outward (`data-reveal-order="center"` on `.tc-track`, Rich, Nov 2026; in page order the looped last card on the left came in last), then the controls.
- Photo frame (`.tc-media`) has no background color (Rich, Nov 21 2026, Jeff's feedback): the sand `#f7efe9` placeholder bled through the anti-aliased rounded edge as a thin light border around every photo on the dark section. Don't put a light background behind rounded, clipped images on dark sections.

## Content careers

Section (Class `content-careers`, Theme light, Background lavender for the bottom glow, Top and Bottom None, named "Content Careers") > component **Content Careers Inner** (`3cbf4688-1c9a-f41f-1e0e-b237e295b92c`, group 4 - Section Partials). Roles come from the **Careers** CMS collection through a Collection List ("Careers List"). Figma `3590:80207` desktop, `3590:80240` mobile. About, "Careers", before the Footer CTA.

Structure: `.content-careers-inner > .ccr-content[data-reveal-group] > (.ccr-ellipse[aria-hidden][data-ignore] > embed svg path.ccr-ellipse-path) + (.ccr-head[data-reveal-group-nested] > Title + p.ccr-intro.g-p-base) + (.ccr-media > .ccr-frame > img.ccr-image + video.ccr-video[data-autoplay-video]) + Careers List (.ccr-list.w-dyn-list > .ccr-items.w-dyn-items[role=list] > .ccr-item.w-dyn-item[role=listitem] > a.ccr-role.g-h3, plus .ccr-empty.w-dyn-empty hidden)`. Prefix `ccr-` because `cc-` is Carousel image cards.

- Inner props: Title (rich text, Heading 2, "Careers"), Paragraph, Image, Image Alt, Video (optional MP4, loops muted over the image).
- **Careers** CMS collection (`6afe02600f45b7beeab81def`, /careers/slug, Harvey, Nov 18 2026; replaced the Roles slot of Content Careers Role instances): Name (role title, the link text), Description (career page hero text), Order (number, sort ascending). Each role links to its own career page: the role link's Link setting is Collection page > Current Careers, set in the Designer (the MCP can only set a static link to the Careers Template, which doesn't pick the current item, and can't bind CMS inside a component); the Link field was removed. Seeded: Designer 1, Freelance Senior Project Manager 2, Junior Visual Designer 3, Senior Project Manager 4, SEO Specialist 5, all with the Figma placeholder description.
- Collection List built and bound on the About page, then moved into `.ccr-content` as its last child in the Designer (the MCP can't bind CMS fields inside a component). The wrapper (`.ccr-list`) is the grid item; the list (`.ccr-items`) carries the column and the gap; each item (`.ccr-item`) is flex so the link sizes the row.
- No roles: the empty state (`.ccr-empty`) is hidden and `blocks/content-careers.css` hides the whole `.ccr-list` when it has no `.w-dyn-item`, so the rest of the section stays and no gap is left.
- Content Careers Role (`721ca3e0-33f6-db26-8f25-481b9acbcdf5`) is no longer used.
- Layout like Accordion with media: two columns (416 and 488px, space between, max 1062px), the frame (4:5) starts 120px down and spans both rows, the roles sit 88px under the head. 991px and below: one column, head centered, frame 5:4, 56px head to image, 60px image to roles, the role list centered as a block with its rows left aligned (Figma mobile).
- Role spacing: Figma's 40 / 32px is cap to cap with trimmed text, so the CSS gap is fluid 22 to 26.4px (`g-h3` line height 1.2), which gives Figma's 60 / 46px pitch. Hover (mouse only): lavender, 0.4s neutral (`blocks/content-careers.css`). The hover runs on a `--ccr-hover` 0 to 1 number mixed into text/primary (same trick as the FAQ icon), not a `color` transition, so the roles follow the page's theme fade in step with the other text instead of trailing it (Rich, Nov 2026).
- Ellipse: desktop only, a 940 x 588.56 ellipse turned -30 degrees (box 1108 x 980, `69.25rem`), centered on the content and 55px lower, `text/secondary` at 30% like Icon text centered. Draws in once at 66% of the viewport (`blocks/content-careers.js`, same `drawOnView` values as Footer CTA, `ELLIPSE.start` -6). Reduced motion: drawn.
- Fluid 393 to 1440: padding 120 to 160, role gap 22 to 26.4.
- Motion: head lines reveal, then the frame, then the roles as one block (no nested stagger, like Accordion with media).

## Globe

Component **Globe** (`4329dbdc-0574-aea0-8472-ccd7cfdebbce`, group 3 - Layout Partials): `div.g-globe[data-globe] > embed > svg`, 88×60 (5.5rem), lavender. The old site's icon, unchanged: five meridians morph left edge to center to right edge with SVG `<animate>` (6.25s loop, 1.25s apart) so the globe spins. No props, fixed icon (Rich, Nov 2026).

- Improvement over the old site: `site/animation.js` (`handleGlobe`) pauses the SVG off screen (IntersectionObserver) and keeps it still with reduced motion; the old one spun forever. Cleanup on page change.
- Each meridian's static `d` matches its own frame at time 0 (the old site had all five on the left edge, hidden under the outline). So wherever the animation doesn't run (Designer, paused, reduced motion) it still reads as a globe, and the first animated frame is identical, so there's no jump.

## Icon text centered

Section (Class `icon-text-centered`, Theme light, Background cream for the sand glow at the bottom, Top and Bottom None, named "Icon Text Centered") > component **Icon Text Centered Inner** (`790a36e8-a2e2-1a24-7e2d-3ab6cd7079e0`, group 4 - Section Partials). Figma `3585:76704` desktop, `3585:76722` mobile. Home 6, "Success is measured by...".

Structure: `.icon-text-centered-inner > .itc-wrap[data-reveal-group] > .itc-ellipse[aria-hidden][data-ignore="true"] (embed > svg path.itc-ellipse-path) + (.itc-icon > Globe + p.itc-eyebrow.g-eyebrow) + (.itc-content[data-reveal-group-nested] > Title + p.itc-body.g-p-base)`.

- Props: Eyebrow (default "Est. 2001"), Title (rich text; desktop line break after "by", "and" italic), Body.
- Everything centered. Eyebrow in primary text (Figma black, the global eyebrow is gray), body in text/secondary, max 563px.
- Padding top 120 to 206.5 (Figma's updated 790px desktop frame), bottom 120 to 334.5 (Figma plus up to 128px so the ellipse line ends inside the section and stays about 200px clear of the next heading at 1440, Rich, Nov 2026). The ellipse is anchored to the content, not the section: it's centered on `.itc-wrap` (icon + text, `position: relative; z-index: 0`, holds the 48 to 64 gap) and lowered 8 to 50px like Figma, so padding changes never move it. The section clips it only sideways (`blocks/icon-text-centered.css`: `overflow-x: clip`, `overflow-y: visible`, `contain: none`; with no clip at all the ellipse made the page wider than the screen below 1440, 1053px at 940 and 640px on phones, so device emulation zoomed the page out and the fixed background gradient ended short, Rich, Nov 2026).
- Spacing is all flex gaps, no margins: `.itc-wrap` gap 48 to 64 (icon group to content), `.itc-content` gap 32 to 56 (title to body), `.itc-icon` gap 24 (globe to eyebrow). Padding 120 to 160. All fluid 393 to 1440.
- Ellipse (Figma update, Rich, Nov 2026; desktop `5276:16557`, mobile `5276:16688`): same -30 deg shape as the Footer CTA ellipse, color text/secondary at 30% opacity (#4D4D4D at 30% lands on Figma's #CCC over white but stays a darker line over the lavender glow; solid #CCC is about as light as the lavender and vanished there, which looked like it went behind the gradient, Rich, Nov 2026), box 886 to 1423px wide (ellipse 751 to 1206), centered on the content and lowered 8 to 50px like Figma (Figma's 9 to 12px sideways offsets skipped, centered). It's bigger than the section, so the section clips it top and bottom like Figma. `.itc-wrap` is `position: relative; z-index: 0` so the ellipse sits behind the text but above the background glow.
- Motion: `.itc-wrap` is solo with `.itc-content` as a set: the icon group (globe + eyebrow as one) has its own trigger, the heading and paragraph share one trigger (when `.itc-content` reaches 75%) and stagger 0.1s (Rich, Nov 2026; one group, everything solo and a 60% trigger were tried before); the ellipse is skipped by the group and draws from a point into the full loop when the section reaches 66% of the screen (`blocks/icon-text-centered.js`, 1.75s signature, same as the Footer CTA via the shared `drawOnView()` in `helpers/ellipse.js`). Reduced motion or already scrolled past: drawn.

## Carousel image cards

Renamed from carousel-cards (Rich, Nov 2026); the `cc-` child prefix stays.

Section (Class `carousel-image-cards`, Theme light, Background cream, Top and Bottom None, named "Carousel Image Cards") > component **Carousel Image Cards Inner** (`e43a1de3-0a1f-560d-dba8-679db9520e57`, group 4 - Section Partials), Cards slot holds **Carousel Card** instances (`6ed69356-00aa-a3f0-39f7-aaa47128628b`). Figma `3585:76878` desktop, `3585:76753` mobile. Home 7, "Partnering with forward thinking clients".

Structure: `.carousel-image-cards-inner > (.cc-head[data-reveal-group] > Title + .cc-tabs[data-carousel-tabs]) + .cc-pin > (.cc-main[data-reveal-group] > .cc-viewport[data-carousel-viewport][data-accordion="single"][data-accordion-query="(max-width: 767px)"] > slot[data-carousel-track][data-reveal-group-nested] > cards) + .cc-cta > Button)`.

Card: `.g-accordion-item.cc-card[data-accordion-item] > .cc-tab.u-designer-only (Tab) + h3.cc-heading > button toggle (Tab + chevron) + panel > body > .cc-media > img.cc-image + .cc-text > h3.cc-title.g-h3 (Title) + .cc-copy.g-p-base (rich text)`.

- Inner props: Title (rich text, Heading 2, "forward" italic, line break after it), CTA Text, CTA Link (default /clients).
- Card props: Tab (jump link and mobile row label), Title (desktop heading), Text (rich text; bold the first word, it shows black via Global Styles `.cc-copy strong`), Image, Alt.
- Scroll lock, OFF (client rejected it, Nov 2026; `MODE = 'drag'` now, the drag carousel runs at 768+). The code and `SCROLL` settings stay in the file; `MODE = 'scroll'` and a rebuild turns it back on. How it worked, desktop 992+: `MODE = 'scroll'` at the top of `blocks/carousel-image-cards.js`. Built like the old site's scroll sections (`old-site-audit.md` > Scroll-driven sections): `.cc-pin` (plain div in Webflow around `.cc-main`) is made tall by JS, and `.cc-main` (cards row + button) is `position: sticky`, centered on screen (`--cc-top`; the cards row alone if both don't fit). Motion settings (`speed, entry, corner, read, drift, bottom, top`), all in `SCROLL` at the top of `blocks/carousel-image-cards.js` (rem values scale with the root size):
  - `entry` (15rem, 240px): how far right the row starts; it slides into place by the lock, so the first card lines up with the title exactly at the lock.
  - `corner` (24rem, 384px): width of the rounded lock on each side. Over this much scroll the row's upward speed eases out while the sideways speed eases in, so there's no magnet tug; the unlock is rounded the same way. A small `translateY` on `.cc-main` on top of the sticky position does the vertical part.
  - `read` (26rem): scroll between the last card reaching the right edge and the unlock, so VC Firms can be read while locked.
  - `drift` (0.4): after the last card arrives, the slide eases down to this share of its speed and keeps it until the row has left (1 = full speed, 0 would stop it and feel stuck).
  - `speed` (1): px of slide per px of scroll while locked.
  - `bottom` (2rem): space kept under the button when locked.
  - `top` (5.5rem): least space above the row when locked.
  - Position when locked: the cards row is centered on screen, lifted only as far as needed to keep the button `bottom` above the screen edge, but never higher than `top` from the top (Rich, Nov 2026: on 1512x861 it locked 20px from the top). So on laptop heights the button can sit partly below the fold until the row unlocks. At the time: 1440x900 88px (button visible), 1512x861 92px (button 52px below), 1920x1080 117px (79px below), 2560x1440 303px (visible).
  - Set straight from the scroll position on every update (no tween), measured from the lock point in page coordinates, re-measured on every refresh, plus on every resize frame (window resize, or `.cc-main` / track size change) the block re-measures itself and re-renders in the same frame, keeping your place in the locked stretch, then a full ScrollTrigger refresh follows 0.15s after the size settles (so there's no stale frame while the page-wide refresh is still waiting); on desktop the cards' accordion transitions are off (`carousel-image-cards.css`), so coming back from a phone size the cards are open at once (Rich, Nov 2026: coming back from a phone size, e.g. DevTools device mode, the cards are still a collapsed accordion animating open for 0.7s, so the lock was measured too short and stayed wrong until a reload). Measured: speed change per 10px of scroll stays at 0.04 or less through the lock. Tabbing into a card jumps the page to the scroll spot that shows it. Resizing keeps your place (Rich, Nov 2026): measurements run on ScrollTrigger's global `refreshInit` (before any trigger recalculates), and if the row was locked, the page is put back at the same progress after the refresh (the page gets shorter or taller with the screen, so the old pixel scroll used to land somewhere else). Crossing 992 or 768 (scroll lock, drag, accordion) puts the cards row back at the screen position it had before the resize (taken from the last scroll before the resize started, since the resize event fires after the layout has already changed). Tablet 768 to 991 keeps the drag carousel below, mobile keeps the accordion. Revert: `MODE = 'drag'` and rebuild (`.cc-pin` then does nothing). Without `.cc-pin` it falls back to the drag carousel.
- Drag carousel (current, `MODE = 'drag'`, 768+; tab row is hidden in Webflow, `cc-tabs` display none, so there are no tabs on the page): `blocks/carousel-image-cards.js` builds the tab row from each card's Tab text (`button.cc-tab.g-p-sm`, `aria-controls` the card) and makes the row draggable (shared `helpers/card-slider.js`: GSAP Draggable + Inertia, snaps to each card's left edge, edge resistance 0.75). Tabs jump to their card (`DURATION`, 0.6s, `neutral` from `motion.json`, instant with reduced motion; was `signature`, Rich found it unresponsive, Nov 2026); the active tab gets `data-active` (no style yet, not in the design). Arrow keys, Home, End move between tabs. Focus inside a card brings it into view. Resizes re-measure. The row bleeds to the right screen edge (`margin-right: calc(50% - 50vw)`) and the viewport doesn't clip, so cards stay visible on both sides up to the screen edge (the section clips there). Dragging or jumping stops when the last card's right edge meets the container's right edge, so the last tabs scroll only as far as that (Rich, Nov 2026: tried letting every card reach the left edge, reverted). Tabs turn lavender on hover (0.4s neutral, mouse only, `blocks/carousel-image-cards.css`). Tab jump speed: `DURATION` at the top of `blocks/carousel-image-cards.js`.
- Card sizes repeat by position (`nth-child(3n+1/3n+2/3n)` in `carousel-image-cards.css`), so no per-card setting. 768 and up (updated desktop design, Rich, Nov 2026, Figma rounded): landscape 434x289 (3:2), portrait 343x420, wide 428x343, 40px apart. Mobile accordion keeps the earlier shapes (3:2, 411/503, 512/410) at full width. The Designer grid uses the same shapes and 40px column gap (Global Styles). The Designer grid uses the same shapes (Global Styles). One image per card, cropped with object-fit cover.
- Mobile (767 and below): the same cards are a one-open accordion labeled with Tab; all rows start closed. Chevron gray closed, lavender open; last row has no border.
- Designer only (Global Styles): cards in a grid, 3 columns on desktop, 2 at 991 and below, 1 at 767 and below, each card full width with its Tab pill on top; the empty tab row is hidden. The rule targets `.cc-viewport:has(> .cc-card)` or `.cc-viewport > :not(.cc-card)` because the Designer may not render a slot wrapper. Also Designer only: `.g-accordion-panel` gets one full-width column, because the Designer treats the panel (`display: grid`) as a Grid element and adds its default 2 columns (`wf-grid`), which squeezed card content to half width.
- The bold lead word is Graphik Medium (`.cc-copy strong { font-weight: 500 }` in Global Styles); without it the Designer used a synthetic bold.
- Motion: head group (title, tabs), then cards staggered, then the button. No drag cursor label.
- No drag zoom (Rich removed it, Nov 2026). The shared helper still accepts a `zoom` option if it's wanted again.

## Carousel icon cards

Section (Class `carousel-icon-cards`, Theme light, Background lavender, Top and Bottom None, named "Carousel Icon Cards") > component **Carousel Icon Cards Inner** (`d5b4efaa-806d-db0b-2f0b-55938701da02`, group 4 - Section Partials), its Cards slot holds **Carousel Icon Card** instances (`1f2f5ebb-b7b9-2747-fa15-ad110b86cdcf`). Figma `3590:82986` desktop, `3590:83235` mobile. About, "4 principles behind every brand we ship".

Structure: `.carousel-icon-cards-inner > (.cic-head[data-reveal-group] > Title (H2) + p.cic-intro.g-p-base) + (.cic-main[data-reveal-group][role=region][aria-roledescription=carousel] > (.cic-viewport[data-carousel-viewport] > slot.cic-track[data-carousel-track][data-reveal-group-nested] > cards) + .g-carousel-controls[data-carousel-controls] > (.g-carousel-arrows > button.g-carousel-arrow[data-carousel-prev] + button.g-carousel-arrow[data-carousel-next]) + .g-carousel-dots[data-carousel-dots] > button.g-carousel-dot)`. The controls use the shared carousel control classes (see Carousel controls).

Card: `.cic-card > p.cic-number.g-h3 (Number) + .cic-body > img.cic-icon (Icon, Icon Alt) + .cic-text > h3.cic-title.g-h3 (Title) + p.cic-copy.g-p-sm (Text)`.

- Inner props: Title (rich text, Heading 2, line break after "behind", italic "every brand"), Intro. Card props: Number (text, so editors can number freely), Icon (SVG image), Icon Alt, Title, Text.
- Card shapes repeat by position every 3 (Global Styles, so the Designer shows them): wide short 518 x 380, narrow tall 410 x 500, wide medium 512 x 424 at 1440 (320 x 331, 253 x 449, 315 x 368 at 393). Heights are minimums, so longer text grows the card (Rich). Figma's card 4 (512 wide) is shape 1 again.
- The number uses the card title style on all sizes (Rich: Figma's mobile Graphik 16 was a design error).
- Fluid 393 to 1440: card padding 24 to 48, number to icon 32 to 64, icon 56 to 74px tall, icon to title 24 to 32, title to text 16 to 24, card gap 20 to 32, head to cards 64 to 120, section padding 120 to 160. Head gap 32, cards to controls 64, arrows 56px with 8px gap, dots 16 x 2px with 8px gap (26px tall hit area).
- Motion and behavior (`blocks/carousel-icon-cards.js` on the shared `helpers/card-slider.js`): drag with momentum and snap to each card (same feel as the image carousel), the row bleeds to the right screen edge and stops when the last card meets the container edge. Arrows and dots jump 0.4s on `signature` (old quotes slider value; the old site's default ease). Drag release (throw and snap) uses InertiaPlugin's own physics in both carousels, same as the old site, so no ease applies there; one dot per snap stop (cards that end at the same final stop share one), built by the JS from the Webflow dot template. Disabled arrow = ghost (white, line-art border and arrow, `blocks/carousel-icon-cards.css`), active = black with a lime arrow. Arrow hover (old `btn-arrow`, improved): each button has two arrow copies; on hover or keyboard focus the arrow slides out 2.5rem and the copy slides in from the other side (0.7s signature, clipped by the circle). Unlike the old site the rest state has the transition too, so leaving the button or the button turning disabled mid-hover eases the arrow back while the colors fade to the ghost state (0.5s), instead of snapping. Reduced motion: crossfade only. Active dot is black. Controls are hidden by default (Webflow `display: none`, so the Designer doesn't show them either) and only appear when the row can scroll: the script sets `data-carousel-scrollable` on the section, which `blocks/carousel-icon-cards.css` turns into `display: flex` (Rich, Nov 2026). No flash of controls before the script runs. Reduced motion: jumps are instant. Reveal: head group, then cards staggered, then the controls.
- Designer only (Global Styles): cards in a grid, 3 columns (2 at 991, 1 at 767), full column width, keeping each shape's minimum height.

Shared carousel (`helpers/card-carousel.js`, `createCardCarousel(section, { cards, jump })`, returns a cleanup): the arrows, dots and scrollable flag on top of the card slider, moved out of `blocks/carousel-icon-cards.js` unchanged (Harvey, Nov 19 2026) so Carousel icon cards and Content testimonials share it.

Shared slider (`helpers/card-slider.js`, `createCardSlider({ viewport, track, cards, jump, zoom, onChange })`): Draggable + Inertia with the image carousel's settings, snaps per card, `goTo(i)`, re-measures on resize, focus inside a card brings it into view, returns `{ goTo, snaps, destroy }`. Used by Carousel image cards (tabs) and Carousel icon cards (arrows, dots).

## Content testimonials

Section (Class `content-testimonials`, Theme light, Background lavender, Top and Bottom None, named "Content Testimonials") > component **Content Testimonials Inner** (`54a98fc1-e359-b77a-8347-0e5cf32fbc08`, group 4 - Section Partials), its Cards slot holds **Content Testimonials Card** instances (`a4e8e5f7-78ed-7193-a160-0b62679f3262`). Figma `3628:97592` desktop, `3628:97650` mobile. Clients page, "Kind words from kind clients", after Client Listing (Nov 19, 2026).

Structure: `.content-testimonials-inner > (.cts-head[data-reveal-group] > embed.cts-heart (inline SVG heart, lavender) + Title) + (.cts-main[data-reveal-group][role=region][aria-roledescription=carousel][aria-label=Testimonials] > (.cts-viewport[data-carousel-viewport] > slot.cts-track[data-carousel-track][data-reveal-group-nested] Cards) + .g-carousel-controls[data-carousel-controls] > (.g-carousel-arrows > button.g-carousel-arrow[data-carousel-prev] + button.g-carousel-arrow[data-carousel-next]) + .g-carousel-dots[data-carousel-dots] > button.g-carousel-dot)`. Same controls as Carousel icon cards (see Carousel controls).

Card: `.cts-card > figure.cts-figure > (figcaption.cts-person > img.cts-avatar + .cts-who > p.cts-name.g-h3 + p.cts-handle.g-p-base) + blockquote.cts-quote`.

- Inner props: Title (rich text, Heading 2, line break after "words", "from" italic; shared Title size, 28px on mobile where Figma has 32). Card props: Photo (64px round, decorative alt since the name follows), Name, Handle (e.g. @apple), Quote. Static cards (Harvey, no CMS): add Content Testimonials Card instances to the Cards slot.
- Card shapes repeat by position every 3, like Carousel icon cards (Shared styles, so the Designer shows them): 518 x 380, 410 x 500, 512 x 424 at 1440 (311 x 291, 280 x 389, 300 x 300 at 393). Heights are minimums, so longer quotes grow the card. White, 1px line-art border, radius base.
- Fluid 393 to 1440: section padding 120 to 160, head to cards 64 to 120, cards to controls 64 to 96, card padding 32 to 48 (bottom 64 to 48, Figma mobile), photo to name 16 to 24, person to quote 24 to 32, name to handle 8, quote 14 to 16px with line height 22.4 to 28.8px (text/secondary), card gap 20 to 32, heart 23 x 20 to 37 x 32 with 16 to 24 to the title.
- Background lavender gives the bottom fade (Figma).
- Motion and behavior: `blocks/content-testimonials.js` on the shared `helpers/card-carousel.js` (same as Carousel icon cards: drag with momentum and snap, arrows and dots jump 0.4s `signature`, controls only when the row can scroll, reduced motion jumps instantly). `blocks/content-testimonials.css`: overflow clip and grab cursor. Reveal: head, then cards staggered, then controls.
- Designer only (Designer styles): cards in a grid, 3 columns (2 at 991, 1 at 767).

## 3 column cards

Section (Class `three-column-cards`, Theme dark, Background lavender, Top and Bottom None, named "3 Column Cards") > component **Three Column Cards Inner** (`1475d77d-07c5-7ae0-7784-15604e99ab25`, group 4 - Section Partials). Figma `2928:84076` desktop, `2975:44999` mobile. Home 8, "The future moves forward" (old site `blog-grid`).

Structure: `.three-column-cards-inner > .tcc-head[data-reveal-group] > Title` + `.tcc-list[data-reveal-group] > .tcc-item > a.tcc-card.g-card[data-cursor-text="Read more"] > (.tcc-media.g-card-media > img.tcc-image) + .tcc-text > (p.tcc-category.g-p-base + .tcc-body > (h3.tcc-name.g-h3 + p.tcc-link.g-p-base "Read more"))`.

- **Blog** CMS collection (`6aef9c724e31fc0f9c69dab7`, /blog/slug), structure copied from V1's Blog Articles (Rich, Nov 2026): Name, Slug, Thumbnail, Category (reference to **Blog Categories** `6af6380e211e2365c5f5ecf5`, required, field slug `category-2`), Date Published (sets the order), Short Description (also the meta description), Header Image (2160 x 1080), Article (rich text, never H1), SEO Title, SEO Description, OG Image. V1's Thumbnail Media and Contentful ID were left out on purpose. Blog Categories items as V1: News, Insights, Customer Trends, Web & Digital Design, SEO & Digital Marketing. The old Category option field (News / Insight) was deleted after the card text was rebound to Category > Name. 3 sample items from Figma (no images yet).
- Collection List: built and bound on the page (Blog, Date Published newest first, Limit 3; list `tcc-list` + `data-reveal-group`, item `tcc-item`, card links to the Blog item page; image = Thumbnail, category = Category > Name, heading = Name), then cut and pasted into the component after `.tcc-head` (the MCP can't bind CMS fields inside a component or move page elements into one).
- Inner prop: Title (rich text, Heading 2: line break after "future", bold the dash for lavender, italic "forward").
- Title hanging indent (Global Styles): every line after the first starts 1.5em in, desktop and mobile (Figma ~83px at 56px, ~47px at 32px). Mobile centers the title block, text stays left.
- Layout: 3 columns, 1.5rem apart, top aligned; one column at 767 and below, 4rem apart. Shapes by position: 5:4, 4:5, 5:4 (`.tcc-item:nth-child(3n + 2)` in Global Styles, so the Designer matches).
- Fluid 393 to 1440: padding 120 to 160, title to cards 64 to 96, image to text 16 to 24. Category to title 16, title to "Read more" 24. Mobile text has 2.5rem right padding.
- Mouse: whole card is the link, image edges inset on hover (`g-card-media`), cursor "Read more"; the "Read more" line hides (`blocks/three-column-cards.css`). Touch: the underlined line shows.
- Motion: two reveal groups: the title, then the cards one after another once the cards themselves reach 75% of the screen. (One group on the Inner started the cards while they were still below the screen, so they were done by the time they scrolled in.)

## FAQ accordion

Section (Class `faq-accordion`, Theme dark, Background lavender, Top and Bottom None, named "FAQ Accordion") > component **FAQ Accordion Inner** (`0c20d0f5-b81f-a55c-b0dd-004108c81109`, group 4 - Section Partials). Figma `2928:84077` desktop, `2975:45000` mobile. Home 9.

Structure: `.faq-accordion-inner > .fa-head[data-reveal-group] > Title` + Collection List `.fa-list[data-accordion="single"][data-reveal-group] > .fa-item[data-accordion-item] > (h3.g-accordion-heading > button.g-accordion-toggle.fa-toggle[data-accordion-toggle] > (.g-accordion-title.g-h3 + .fa-icon > .fa-icon-bar x2)) + .g-accordion-panel[data-accordion-panel] > .g-accordion-clip > .g-accordion-body.fa-body > (p.fa-lead + p.fa-answer.g-p-base)) + .fa-line > .fa-fill`.

- **FAQs** CMS collection (`6aefa3d062e0b52a66637714`): Name (the question), Lead (lavender line), Answer, Order, Show on Home. Home list: Show on Home is on, Order ascending, Limit 5. 4 sample items (only the second has real copy).
- The list is built and bound on the page, then cut and pasted into the component after `.fa-head` (same MCP limit as the Blog list).
- Shared `site/accordion.js` (`single`): all rows start closed, one open at a time, clicking the open row closes it, like the old site. Rows reuse the `g-accordion-*` panel/clip/body/toggle classes so the open animation and ARIA come from the Accordion module.
- Old site behavior (Figma "same functionality as build"), `blocks/faq-accordion.css`: the divider (#4d4d4d) fills lavender left to right when open; hovering a question moves the fill to that row (mouse only); the plus rotates into a lavender minus (the lavender is mixed in through a `--fa-open` 0 to 1 number, so the icon follows the page's theme fade in step with the text instead of trailing it); the answer doesn't fade or move: it stays still and the divider uncovers it as the row opens, like the old site. The divider sits right at the opening edge: the closed-row gap is padding on the question, the space under the answer is inside the panel, and the panel (not `.g-accordion-clip`) clips, because mid-animation the panel box runs up to ~40px taller than its animating row. 0.7s signature; none with reduced motion.
- Fluid 393 to 1440: padding 120 to 160, title to list 64 to 96, rows 32 to 48 apart, question to divider 32 to 48 (padding on `.fa-toggle`), icon 12 to 16px. Open: question to answer 48 (`.fa-body` top padding 16 to 0 on top of the question padding), lead (20px) to answer 24, answer to divider 64 to 48 (`.fa-body` bottom padding), answer max 46rem.

## Footer CTA

Section (Class `footer-cta`, Theme light, Background transparent, Top and Bottom None, named "Footer CTA", last in `main`, right before the footer) > component **Footer CTA Inner** (`b897f362-152c-00b2-dbf9-fd7d82ef3ffe`, group 4 - Section Partials). Figma `3114:115146` desktop, `3588:78311` mobile. Home 11 (old site `prefooter`).

Structure: `.footer-cta-inner > .fcta-content[data-reveal-group] > (.fcta-ellipse[aria-hidden][data-ignore="true"] > embed > svg path.fcta-ellipse-path) + Title (Display variant) + Button (Black)`.

- Props: Title (rich text: Heading 2, bold the dash for lavender, line break after "move"), CTA Text (default "Become a client"), CTA Link (default /lets-talk).
- Spacing, fixed (Rich, Nov 2026): padding top 120 to 330 (desktop raised over Figma's 253 per Rich: +50%, then 50px back, phones keep Figma's 120), bottom 96 to 184 (Figma update `3114:115146` / `3588:78311`, Rich, Nov 2026; was 24 to 71). It used to stretch to fill the screen with the footer, which left as little as 154px above the content on short desktops (1512 x 861 had 168), so the switch from the dark FAQ to the light CTA felt rushed, and up to 456px on tall screens. Now: 233 to 337px above on desktops (23 to 32% of a laptop screen), 337px max at 4K (root scaling), 120 on phones. On short screens the CTA and footer are a bit taller than the screen. `--g-footer-height` (`Global.observeFooterHeight()`) is no longer used by any CSS.
- Fluid 393 to 1440: heading to button 80 to 64. Ellipse box 347 to 802px wide (the -30 deg ellipse, 680 x 427 at desktop), centered on the content and raised 77 to 47px like Figma; it's taller than the section on desktop, so this section turns off the global `contain: paint` (`section.footer-cta { contain: none }` in `blocks/footer-cta.css`, Rich, Nov 2026) and the ellipse shows in full, running into the footer's top padding (and on short desktop screens a little above the section). Same gray as the hero ellipse.
- Motion (old prefooter): heading and button fade up as one reveal group; the ellipse is skipped by the group (`data-ignore`) and draws from a point into the full loop when the section reaches 66% of the screen (`blocks/footer-cta.js` via `drawOnView()` in `helpers/ellipse.js`, IntersectionObserver, 1.75s signature, same `ellipseDraw()` values as the hero). Reduced motion or already scrolled past: drawn, no animation.

## Secondary hero

Section (Class `secondary-hero`, Theme light, Background lavender, Top and Bottom None, named "Secondary Hero") > component **Secondary Hero Inner** (`1f887704-4af6-98f1-73f4-7f75eea8a976`, group 4 - Section Partials). Figma `3590:84182` desktop, `3590:84167` mobile. About 1. Built like the old About header (`about-header`).

Structure: `.secondary-hero-inner > .sh-content > .sh-ellipse[aria-hidden] (embed svg path.sh-ellipse-path) + .sh-heading[data-reveal=display] > Title (Display variant) + p.sh-para.g-p-base[data-reveal=lines]`. Props: Title (rich text, bound to the Title's Text), Text.

- Heading is the Title rich text (Rich, Nov 2026), so editors aren't tied to a line pattern: set the block to **Heading 1**, Shift + Enter for new lines, bold = lavender (the dash), italic = serif italic. Every line after the first is indented `3.6em` on desktop, whether lines are Shift + Enter breaks or separate blocks (hanging indent, `.sh-heading .g-title` rules in Global Styles embed 2, so the Designer shows it; old `is--about-header-line-2` value, 288px at 1440 like Figma); 991 and below no indent and lines wrap naturally (Figma's "— B2B" on its own line isn't forced, Rich chose natural wrap). The Designer's red outline on Title blocks now accepts h1 too.
- Height like the old site: 992 and up the inner is at least `min(100svh, 60rem)` with the content centered (capped like the Footer CTA so 4K and other very tall screens don't get a huge empty hero: 960px at 1440, 1280px above 1920 with root scaling; Rich, Nov 2026) (old `100dvh`; svh so Safari's toolbar doesn't resize it), and the Images Marquee below is pulled up so its photo row starts at 75% of the screen height, filling the bottom 25% (Figma note says roughly 30%; Rich toned it down 5%, Nov 2026; the old site used 20%): `margin-top: calc(-1 * min(25svh, 15rem) - marquee top padding)` in `blocks/images-marquee.css`, and the hero's bottom padding is `min(25svh, 15rem) + 2rem` so the text stays clear (15rem = 25% of the 60rem cap, so above the cap the row still starts at 75% of the hero). Screens too short for the content show less. 991 and below: height from content, bottom padding 4rem, marquee not pulled up (old site too).
- Text: 302px, right edge of the 66.375rem container on desktop; full width with 2rem right padding at 991 and below. Fluid: top padding 201 to 281px (12.5625 to 17.5625rem, clears the header), heading to text 32 to 24px.
- Ellipse: Footer CTA's shape at 0.8 scale (642px wide at 1440), centered on the content and raised 43px like Figma, hidden at 991 and below (old site hid its header circle there too). Motion (`blocks/secondary-hero.js`, old `revealSVG`): draws from a point into the full loop 1s before the heading ends (1.75s signature, `ellipseDraw(-6)` like the home hero). Reduced motion or already scrolled past: drawn.
- Line indent fits itself (Rich, Nov 2026, replaces the per-page Services / Clients variants): `helpers/indent.js` (`fitIndent`, used by `blocks/secondary-hero.js`, `INDENT = 3.6`) measures every line after the first on desktop and sets `--indent` on `.sh-heading` to `min(3.6em, container width - longest of those lines - 2px)`, so the longest continuation line always fits on one line. Global Styles embed 2 reads it (`padding-left: var(--indent, 3.6em)`, text-indent the negative). Re-measured on resize, breakpoint change and once fonts load; 991 and below no indent. Result at 1440 vs Figma: About 287 (285), Services 175 (161), Clients 155 (149), Work 287 (322). The Designer can't run it, so it always shows 3.6em (long lines may wrap to a third line there only). A line too long even with no indent wraps normally.
- Ellipse: theme secondary text color at 20% opacity on every page (`text/secondary`: #CCCCCC on dark, #4D4D4D on light), matching Figma's 20% line (Rich, Nov 2026: dark pages showed a solid near-white circle).
- Photo row peek (Rich, Nov 2026): after raising the content the row showed 289px at 900 tall; cut by 20% of that to about 231px. The Images Marquee pull is now `calc(-1 * min(100svh, 60rem) * 0.1856 - marquee top padding)` (was `min(25svh, 15rem)`), so the row starts at about 74% of the screen (668px at 900); the hero itself is unchanged. This overrides the 25svh numbers above.
- Content raised (Rich, Nov 2026, about 20% higher on desktop, keeping the gap to the photo row): the hero is 7.2% shorter (`min-height: calc(min(100svh, 60rem) * 0.928)`) and its top padding is that much smaller (`calc(clamp(12.5625rem, 10.6857rem + 7.6409vw, 17.5625rem) - min(100svh, 60rem) * 0.072)`), so the content, the text-to-photos gap and the photo row all move up together (65px at 900 tall; the row now starts at about 68% of the screen instead of 75%). 991 and below unchanged (top padding set back to the plain clamp there). Applies to every Secondary Hero.
- Heading words rise (display reveal) and the text fades up in lines, same as the home hero. Split words reset `text-indent` (`theme/reveal.css`), otherwise each word inherits the hanging indent and slides out of its mask.

## Images marquee

Section (Variant No container, Class `images-marquee`, Theme light, Background lavender, Top and Bottom None, named "Images Marquee") > component **Images Marquee Inner** (`e9fcdfa5-6412-cafb-981b-9c97a097a5d5`), its slot (the `.im-list` itself, named Items in the Navigator) holds **Images Marquee Item** instances (`41723609-bef4-5a77-de79-0b5aab066335`: `figure.im-item > img.im-img`, props Image and Alt, lazy, not draggable). Figma `3590:81740` desktop, `3590:81756` mobile. About 2, right after the Secondary Hero.

Structure: `.images-marquee-inner[data-marquee][data-reveal=fade] > .im-track[data-marquee-track] > slot.im-list[data-marquee-list] > items`. The slot itself carries the class and attribute because the live site renders a wrapper for it.

- Shapes by position, repeating every 5 (nth-child rules in Global Styles embed 2, so the Designer shows them too): square, portrait (263 x 467), square, landscape (589 x 331), portrait. Add more items and the pattern repeats. Fluid 393 to 1440: square 135 to 266px, portrait 133 to 263px wide, landscape 299 to 589px wide, gap 64 to 96px, first photo starts 59 to 160px from the left, padding top 42 to 64px, bottom 132 to 160px. Radius 6px (radius token). The small ellipse on photo 1 in Figma was a design error (Rich), not built.
- Motion (`blocks/images-marquee.js`, old `initDraggableMarquee` values): the list is cloned (aria-hidden) to fill the width, and the row moves left one list width every 30s. Drag flings it like the old site: drag speed times 0.01, capped at 35x, for 0.1s, then eases back over 1s, both on the `signature` ease. The old code names no ease, but the old site sets `gsap.defaults({ ease: "osmo" })` (0.55, 0.05, 0.05, 1, same as our `signature`), so the fling holds its speed and then drops; on GSAP's default `power1.out` it started slowing at once, which felt like resistance (Rich, Nov 2026, measured on both live sites). It always settles moving left (Rich): a right fling glides out like the old one (to a stop over 1s), then eases back into moving left over 1s (signature) instead of swinging straight back through zero; the old site kept moving right. Drag uses ScrollTrigger's built-in Observer (no new plugin) without `preventDefault` or axis lock, and the row has `touch-action: pan-y`, so vertical swipes still scroll the page on phones (the old site blocked them). Cursor grab / grabbing on mouse devices.
- Pauses off screen (IntersectionObserver; the ticker and drag listener are removed). Reduced motion: it stands still (rests at speed 0) but can still be flung. Resizes keep the position. Fades up with the page intro (old site's `data-reveal="fade"`).
- 992 and up the section is pulled up into the hero so the photo row starts at 75% of the screen (`section.images-marquee` in `blocks/images-marquee.css`, see Secondary hero).
- Designer only (Global Styles embed 2, `.wf-design-mode`): the photos sit in a grid, 5 columns (3 at 991, 2 at 767), each as wide as its column with its shape's aspect ratio, so editors see every photo and the pattern.

## Hover video

`site/media.js` (module `Media`) handles any `video[data-hover-video]` (and `video[data-autoplay-video]`, which plays while on screen instead of on hover; see Accordion with media): the attribute's value is the MP4 link (bind it to the CMS field). Mouse: plays muted while the thumbnail is hovered (the video's parent, e.g. `.wl-media`; a `[data-hover-video-trigger]` ancestor overrides it), not the whole card, like the old site. On leave it fades out in 0.2s (ease) and only then pauses and rewinds, so the rewind is never seen and the next hover starts from the beginning; hovering back in during the fade just fades it back in. Same as the old site. Touch: plays while on screen. Never with reduced motion; pauses off screen and in hidden tabs; the video file loads on first play only. `data-playing` fades the video in over the image (0.2s ease, `hovers.css`). An empty value (no Hover Video set) is ignored. JS sets muted and loop itself, so the attributes in Webflow don't matter.

## Hero Featured Insight

Section (Class `hero-featured-insight`, Theme light, Background cream-reversed, Top and Bottom None, named "Hero Featured Insight") > component **Hero Featured Insight Inner** (`6cac6d0a-e60d-d451-79e9-0ccc5dac6758`, group 4 - Section Partials). Figma `3087:96279` + `3637:102852` desktop, `2928:82498` + `3641:110058` mobile. Insights page.

Structure: `.hero-featured-insight-inner > h1.hfi-title.g-display[data-reveal=display] "Insights"` + Collection List (Blogs, curated "Featured" selection, 1 item) `> item > a.hfi-card.g-card[data-cursor-text="Read insight"][data-reveal-group] > (.hfi-text > p.hfi-label.g-p-base "Featured" + h2.hfi-name.g-h2 (Name) + p.hfi-link.g-p-base[aria-hidden] "Read more") + (.hfi-media.g-card-media > img.hfi-image (Header Image) + img.hfi-thumb (Thumbnail))`.

- Featured post: picked by a selection (curated Collection List, Rich, Nov 2026), like the Work listing's Items. It also appears in the grid below (Figma).
- Fluid 393 to 1440: padding top 178 to 210 (Figma spacing plus the nav, which overlays the page), bottom 96 to 80; title (Display, 36 to 80) to featured 64 to 120; text to image 24 to 64; label to title 16.
- Desktop: text above a 2:1 image (Header Image, 2160 x 1080), cursor bubble "Read insight" (Figma note: same cursor as the work thumbnails), image edges inset on hover (`g-card-media`). 767 and below: image first (`flex-direction: column-reverse`), 4:5 Thumbnail instead of the Header Image, underlined "Read more" (hidden for mouse users, `blocks/hero-featured-insight.css`).
- Motion (V1 blog page): heading rises in words (display reveal); the featured text and image are past the trigger on load, so they join the page intro after the heading. No block JS.
- Featured item title (`.hfi-name`) max 46rem (736px) (Rich, Nov 21 2026).

## Hero Insight Detail

Section (Class `hero-insight-detail`, Theme light, Background cream-reversed, Top and Bottom None, named "Hero Insight Detail") > component **Hero Insight Detail Inner** (`8822356e-cdfa-ecf2-62ff-b2fedb015f92`, group 4 - Section Partials). Figma `3628:102424` + top of `3641:122955` desktop, `3628:102485` + top of `3641:122896` mobile. Blogs Template (blog post page), first section. Old site: `article-header` + `article-big-image`.

Structure: `.hero-insight-detail-inner > .hid-text > (p.hid-category.g-p-sm[data-reveal=lines-before] + h1.hid-title.g-h1[data-reveal=words] + p.hid-desc.g-p-base[data-reveal=lines])` + `figure.hid-media[data-reveal=fade] > img.hid-image + img.hid-thumb`.
- The image sits flush with the section bottom and fades up 1em, so the section turns off the global `contain: paint` (`blocks/hero-insight-detail.css`: `overflow-x: clip; overflow-y: visible; contain: none`, Rich, Nov 2026); before, the section clipped the bottom of the image while it rose into place.

Props (bound on the Blogs Template): Category (Category > Name), Title (Name), Description (Short Description), Image (Header Image), Thumbnail (Thumbnail), Alt (Name, used by both images; Rich, Nov 2026).

- Layout: centered text, max 45rem wide, title `text-wrap: balance`, description `pretty`. Fluid 393 to 1440: top padding 178 to 210 (nav included, same as Hero Featured Insight), text gaps 32 to 48, text to image 64 to 96. Description 0.7 opacity at every size (Rich, Nov 2026; Figma mobile had none). Image: full container width, 2:1 Header Image, radius base; 767 and below the 4:5 Thumbnail instead (Webflow display swap, like Hero Featured Insight). Both images are lazy (so the hidden one never downloads) with `fetchpriority="high"`.
- Motion (old site values, no block JS): title words rise (0.8s, stagger 0.034s); category lines start 1.2s before the title ends; description lines 0.625s before; the image fades up 1em at the fade slot (0.4325s before), as the page intro.

## Careers hero

Section (Class `careers-hero`, Theme light, Background cream-reversed for the sand fade at the top, Top and Bottom None, named "Careers Hero") > component **Careers Hero Inner** (`50cb44d7-c428-b840-a220-3446ac596ae0`, group 4 - Section Partials). Figma `3641:125886` desktop, `3641:125907` mobile. Careers Template (`6afe02610f45b7beeab81e29`, /careers/slug), first section.

Structure: `.careers-hero-inner > p.crh-eyebrow.g-p-sm[data-reveal=lines-before] + h1.crh-title.g-h1[data-reveal=words] + p.crh-desc.g-quote-1[data-reveal=lines] + .crh-cta[data-reveal=fade] > Button (Lavender)`.

- Props: Eyebrow (default "Careers"), Title, Description, Button Text ("Apply"), Button Link (default `#`). On the Careers Template, Title is bound to Name and Description to Description. The Apply button will go to a section on the page (Harvey connects it later).
- Layout: centered, description max 762px, title `text-wrap: balance`, description `pretty` in text/primary. Fluid 393 to 1440: top padding 145 to 185 (nav included), bottom 96.
- Spacing: Figma measures from cap top to baseline (trimmed text), so the CSS gaps are smaller to land on the same lines: eyebrow to title 27 to 56, title to description 34 to 43, description to button 39 to 52 (checked in the browser: title cap, description cap and button land on Figma's 274 / 377 / 596px at 1440 and 202 / 272 at 393).
- Motion (no block JS, same as Hero Insight Detail): title words rise, eyebrow lines before the title ends, description lines, the button fades up at the fade slot.

## Careers content

Section (Class `careers-content`, Theme light, Background transparent, Top and Bottom None, named "Careers Content") > component **Careers Content Inner** (`a20e4938-58e8-fad8-3e34-d97d8d6cc33f`, group 4 - Section Partials). Figma `3641:125918` desktop, `3641:125937` mobile ("Careers wysiwyg styles"). Careers Template, after Careers Hero.

Structure: `.careers-content-inner[data-reveal-group] > Rich Text .crc-body.g-rich-text`.

- Prop: Content (rich text), bound on the template to the Careers **Content** field (rich text: paragraphs, Heading 2, numbered and bullet lists, links). The 5 roles have the Figma sample text.
- Layout: 672px column (`42rem`) centered, no top padding (the hero's 96px sits above), bottom 64 to 120.
- Styles: the shared `g-rich-text` (Rich Text Styles), the same as Insight Article (Harvey, Nov 19 2026). The careers-only overrides (lists 16 to 20px, space before an H2 120 to 96px, from the careers Figma) were removed with their page embed, so lists are 20px and the space before an H2 is 96 to 120px like the blog.
- Motion: the text fades up as one block, like Insight Article.

## Careers form

Section (Class `careers-form`, ID `apply`, Theme light, Background transparent, Top and Bottom None, named "Careers Form") > component **Careers Form Inner** (`a7be465a-7356-f779-9133-74cd79f224f1`, group 4 - Section Partials). Figma `5009:12050` desktop, `5010:12253` mobile. Careers Template, after Careers Content. The Careers Hero Apply button links to `#apply`.

Structure: `.careers-form-inner[data-reveal-group] > (.crf-head > Title) + HubSpot Form`.

- Props: Title (rich text, Heading 2; italic "starts here" for the serif, set in the Designer), Required Note ("* Required Fields"), HubSpot group: Region (default `na2`), Portal ID (`245669560`), Form ID (`939b3ceb-be04-41ac-bc8d-7eaeab983f1e`, a temporary contact form until the careers form exists). These pass through to the HubSpot Form instance. Swap the IDs on the instance or the component defaults.
- The form is the shared **HubSpot Form** component (Harvey, Nov 19 2026; it used to be built into this component as `.crf-form`, with `blocks/careers-form.js` and `.css`).
- Layout: form column 580px (`36.25rem`), centered. Fluid 393 to 1440: top padding 64 to 24 (Figma; the Careers Content bottom padding sits above), heading to form 41 to 56 (Figma's 48 / 64 from the heading baseline), bottom 160.
- Motion: the title and the form reveal as one group.

## HubSpot Form

Shared component **HubSpot Form** (`f0a060a0-ab8b-1750-2906-6ebd9cd0c319`, group 3 - Layout Partials), used by Careers Form Inner and Hero Contact Form Inner (Harvey, Nov 19 2026).

Structure: `.g-hs-form > div.g-hs-embed.hs-form-html[data-region][data-portal-id][data-form-id] + p.g-hs-note.g-p-sm + .g-hs-actions`.

- Props: Required Note ("* Required Fields"), HubSpot group: Region (`na2`), Portal ID (`245669560`), Form ID (`939b3ceb-be04-41ac-bc8d-7eaeab983f1e`, temporary). The section components bind these to their own props.
- HubSpot developer embed (was the standard iframe embed, which site CSS can't reach; same setup as soundhound.com): `site/hubspot-form.js` (module `HubspotForm`, selector `.g-hs-form`) loads `js-{region}.hsforms.net/forms/embed/developer/{portalId}.js` once per mount (per portal), and HubSpot renders the form as plain HTML (`form.hsfc-Form`, `hsfc-*` classes) inside `.g-hs-embed`. HubSpot only renders the embeds on the page when its script runs, so every mount removes the old script tag and adds it again (Rich, Nov 2026: the form was missing after leaving Let's Talk and coming back through Barba). HubSpot lists the developer code as a Marketing Hub or Content Hub Professional or Enterprise feature: confirm the plan. The script doesn't run in the Designer, so the component has a Designer-only preview (Rich, Nov 2026): `div.g-hs-preview[aria-hidden]` before `.g-hs-embed`, a dashed box with the title "HubSpot form" (small gray uppercase, like the labels) and three rows, each a small gray uppercase label (`.g-hs-preview-label`: Region, Portal ID, Form ID) above its value (`.g-hs-preview-value`, 16px black, bound to the instance's props). It is `display: none` in its Webflow class; the Designer styles embed in Global Styles (`/* hubspot form preview */`, `.wf-design-mode` only) shows it and hides the empty `.g-hs-embed` and `.g-hs-actions` (the empty holder `site/hubspot-form.js` fills with our Send button on the live site). An empty value reads "Missing" in red and turns the border red. Restyle it with the `g-hs-preview*` classes in the Designer.
- Styles (`theme/forms.css`, Figma): HubSpot's `--hsf-*` variables set on `.g-hs-embed` (Graphik, black text and placeholders, white fields, 1px line-art border, radius base, 15/16px padding so fields are 61px, textarea 233px with 23/16px padding (sides match the inputs, Rich Nov 2026), 16px between rows and fields, 14px gray error text) plus direct rules: lavender border on focus and on invalid fields (`aria-invalid="true"`), empty labels hidden (HubSpot fields set to placeholder only), 0.4s neutral border fade.
- Floating labels and errors (Rich, Nov 2026, like the old site's contact form): the forms are set to placeholder-only labels, so `site/hubspot-form.js` (`floatLabels`, on every render) copies each field's placeholder into `data-g-label` on its empty `.hsfc-FieldLabel`; `forms.css` shows it as the label (`::after`, Graphik 16, 400) inside the field and hides the placeholder. On focus or once the field has a value the label moves up, shrinks to 70% and turns gray (`--_theme---text--secondary`) (0.7s signature, old site `translate(0, -0.875em) scale(0.7)`), the text sits under it (inputs padding 24.8/16/5.2, still 61px tall, so the space above the label's caps equals the space under the value's baseline, about 14.9px; textarea top padding 38). Invalid fields (`aria-invalid="true"`) get a red border (`--g-form-error`, `#ff4c24`, the old site's error color), also while focused. HubSpot's error texts under fields and the "Please complete all required fields." row are visually hidden (screen readers still get them), and the input before a hidden error loses HubSpot's 8px gap (`> :not(:last-child)` margin), so fields don't spread apart when errors appear, and HubSpot's own Send button is always hidden (it showed, orange, with form errors: HubSpot's injected `[data-hsfc-id="Renderer"]` rules came later at the same specificity, so these rules are under `.g-hs-form .g-hs-embed`).
- Dropdowns (Let's Talk Figma): same field box, HubSpot's caret replaced by a 13px black chevron 20px from the right (flips while open), option list with a line-art border and radius, lavender on the focused and selected option. Written against HubSpot's `hsfc-DropdownInput` / `hsfc-DropdownOptions` markup and checked in a mock; the temporary form has no dropdowns, so check it once the real Let's Talk form has them.
- Button and note: HubSpot's own Send button is hidden (its row shows only for form-level errors). The JS builds our Black button (`button.g-btn.g-hs-submit`, same markup as the Button component, lime arrows and hover) in `.g-hs-actions`, takes its text from HubSpot's button, clicks HubSpot's button on click (so HubSpot validates and submits), and mirrors its busy and disabled state. The note and our button only show once the form has rendered (`data-hubspot-ready` on `.g-hs-form`), and hide after a successful submit. Note 16px under the fields, button 32 to 48px under the note, 240px wide.
- Width: 100% up to 580px (`36.25rem`).
- Success screen (Figma `3648:130432` desktop, `3648:130535` mobile; Harvey, Nov 19 2026): `div.g-form-success[role=region][data-theme-section=light][data-bg-section=lavender][data-seconds]` inside the component, hidden (Webflow `display: none`) until a successful submit. Props, group Success: Success Screen (on by default; off keeps HubSpot's inline thank you), Success Title (rich text, Title Display variant), Success Text, Success Button Text ("Back to homepage"), Success Button Link (`/`), Success Seconds (`5`). Careers and Let's Talk both use the Figma copy for now; set Careers' own words on the HubSpot Form instance inside Careers Form Inner.
  - Structure: `.g-form-success > .g-success-ellipse > svg path.g-success-ellipse-path + .g-success-content > (.g-success-head > (.g-success-brand > .g-success-logo (logo embed) + Title) + p.g-success-text.g-p-base) + a.g-success-button > (.g-success-fill + .g-success-icon (arrow, turned) + .g-success-label.g-p-base)`.
  - Success is HubSpot's `hs-form-event:on-submission:success` window event for this form (instance id, else form id), or, as a backup, HubSpot replacing the form after a submit. `helpers/form-success.js` (`showFormSuccess(panel)`) replaces the page content: it moves the panel to the top of `main` (the Barba container), sets `data-form-sent` on `main` (`theme/forms.css` hides every other child) and `data-active` on the panel (shows it, light theme colors), jumps to the top, refreshes ScrollTrigger and applies the panel's theme (light, lavender page gradient). The header and footer stay. It then fades the panel in (0.6s), draws the Footer CTA ellipse (start -6, 1.75s signature), fades up the logo, title, text and button (expo.out, 0.1s stagger), then focuses the button. The black fill grows across the gray button over Success Seconds (linear), then clicks the button so Barba runs the normal page transition home. Clicking the button goes right away. Reduced motion: no fades or draw, the timer still runs. Leaving the page removes the panel and the attribute.
  - Layout (Harvey, Nov 19 2026: keep the header and footer, replace only main): in the page flow, at least the screen height (`100svh`), content centered with 120 top and bottom padding (clears the header). Content 64 logo to title, 32 title to text, 48 text to button; text 596px max, balanced; button 240px; the background is the page's lavender gradient; ellipse 996 to 1422px wide, centered, line-art.
  - Tested in a mock with the built bundles at 1440 and 393: the event path and the backup path both show the screen in place of main with the header and footer kept, the fill is at half after 2.5s, it goes to the link after 5s, no console errors.

## Hero Contact Form

Was "Lets Talk Form" (renamed by Rich, Nov 2026, with its classes: `lets-talk-form-inner` to `hero-contact-form-inner`, `ltf-*` to `hcf-*`). Section (Class `hero-contact-form`, Theme light, Background cream-reversed, Top and Bottom None, named "Hero Contact Form") > component **Hero Contact Form Inner** (`127b7f0c-42bc-0866-b279-0d260c91f1da`, group 4 - Section Partials). Figma `3628:99007` desktop, `3628:99045` mobile. Let's Talk page (`6aef46d6facfed70b85a149d`), first section.

Structure: `.hero-contact-form-inner > (.hcf-head > .hcf-heading[data-reveal=display] > Title (Display variant)) + .hcf-body > (p.hcf-para.g-p-base[data-reveal=lines] + .hcf-cta[data-reveal=fade] > Button (Lavender))) + .hcf-form[data-reveal=fade] > HubSpot Form`.

- Props: Title (rich text; set the block to Heading 1 in the toolbar, shift + enter after "something"), Paragraph, Button Text (`business@baunfire.com`), Button Link (mailto), Required Note, HubSpot group: Region, Portal ID, Form ID (same temporary form as Careers until the Let's Talk form exists).
- Layout: top padding 201 to 209 (nav included: Figma's 120 under an 81 to 89px nav, since our header is fixed over the page; was 120, too close to the header, Rich, Nov 2026), bottom 160, header to form 96 (all sizes). Header centered: title to text 24, text to button 64 to 32, text 544px max with balanced wrapping (two even lines on mobile, like Figma's break). Form box 628px (`39.25rem`) with 24 to 0 padding, so the form is 580px on desktop and full width on mobile.
- Motion: same as the Secondary Hero. Title words rise (`.hcf-heading[data-reveal=display]`), then the paragraph lines (`.hcf-para[data-reveal=lines]`), the button (`.hcf-cta[data-reveal=fade]`) and the form (`.hcf-form[data-reveal=fade]`) in that order. No `data-reveal-group` on the root.
- No block JS or CSS: the form is the shared HubSpot Form.

## Locations

Section (Class `locations`, Theme light, Background transparent, Top and Bottom "3xl → xl" (`ec14290e-a9e6-0754-9bc2-aa1badc32c8e`), named "Locations") > component **Locations Inner** (`b8ed0a41-1d53-0643-59ec-fc6982b065ce`, group 4 - Section Partials), its slot (`loc-track`) holds **Location Item** instances (`0a89bd88-6c9c-86a5-39ff-104284e6b6c0`). Figma `3628:98940` desktop, `3628:100254` mobile. Let's Talk page, after the Hero Contact Form (Rich, Nov 2026).

Structure: `.locations-inner > (.loc-head[data-reveal-group] > Globe + Title + p.loc-intro.g-p-base) + (.loc-main[data-reveal-group] > .loc-mobile-media > img.loc-image + .loc-viewport[data-carousel-viewport] > slot.loc-track[data-carousel-track][data-reveal-group-nested][role=list] > items)`.

Item: `div.loc-item[role=listitem] > .loc-media > img.loc-image + .loc-text > (h3.loc-name.g-h3 + time.loc-time[data-timezone][data-zone-label] > (span.loc-dot + span.loc-time-text.g-p-xs > (span.loc-time-value + span.loc-time-zone)) + p.loc-places.g-p-base)`. A slot can't be a `ul`, so the list uses ARIA roles.

- Inner props: Title (rich text, Heading 2; italic "built for big work." set in the Designer), Intro, Mobile Image + Mobile Image Alt (phones show this one photo above the list; set it to the headquarters photo). Item props: Name, Places, Image + Alt (group Photo), Time Zone (IANA name, e.g. `America/Los_Angeles`, `America/Mexico_City`, `Europe/London`, `Asia/Taipei`, `Asia/Manila`) and Zone Label (optional override; Philippines uses "PHT"), group Clock.
- Layout (Figma): head centered, Globe 88 to 72px, title the Title component (56 to 32, balanced wrapping so phones break after "team,"), intro 596px max, gray, balanced. Head to cards 64. 768 and up: cards 411 x 514 photo (fluid 288 to 411px wide, radius base), 24px apart, the row bleeds to the right screen edge (`margin-right: calc(50% - 50vw)` on `.loc-viewport`); under each photo (24 below) a grid: name (28px, `g-h3` combo at a fixed 1.75rem, -4%) and the time pill top right, places (gray `p-base`) under the name. 767 and below: card photos hidden, `.loc-mobile-media` shows the Mobile Image (same 411:514 shape) 64 above a list; rows 24 apart with a 1px line-art rule and 32 padding above each (not the first), pill centered on the name. Time pill: black, white 12px text, 6/12 padding, 20px radius, 6px lime dot 6px from the text.
- Behavior (`blocks/locations.js`): each pill shows the live local time for its Time Zone, "3:35PM PST" style (hour, minutes, AM/PM, then the Zone Label or the browser's short zone name; zones Intl only knows as "GMT+n" in US English fall back to British names, so London reads GMT/BST; Taipei shows GMT+8 unless a Zone Label is set). Updates on each minute boundary, pauses while the tab is hidden, sets `datetime` (24h) on the `time`. In Webflow the time reads "00:00" and the zone span is bound to Zone Label, so the Designer shows "00:00 PHT" when a label is set and just "00:00" when it is empty (empty zone span hidden with the Webflow `:empty` state) (Rich, Nov 2026). The script fills both; a bad zone name leaves the placeholder. Leave Zone Label empty for zones with daylight saving (a fixed label would stay "PST" in summer). 768 and up the row drags with momentum and snaps per card on the shared `helpers/card-slider.js` (same feel as the carousels, stops when the last card meets the container edge, focus inside a card brings it into view, 0.6s `neutral` for that jump); phones get the plain list. Cleanup on page change.
- `blocks/locations.css`: section clip set to `overflow-x: clip; overflow-y: visible; contain: none` (reveals aren't cut), Globe size, balanced title and intro, grab cursor and no image drag on the row (768 and up).
- Motion: head reveals as one group, then the cards stagger in (Reveal, nested group). New section; the old site had none.
- Designer only (Designer styles embed in Global Styles, `/* locations */`): the cards show as a grid, 3 columns (2 at 991, 1 at 767), not the bleeding row; the empty `.loc-dot` gets no Designer placeholder size (same rule as the burger bars), so it stays 6px.

## Not found

Section (Class `not-found`, Theme light, Background lavender, Top and Bottom None, named "Not Found") > component **Not Found Inner** (`2824d1ca-d21d-eb14-575c-a677500f5596`, group 4 - Section Partials). Figma `5558:22149` desktop, `5558:22180` mobile. 404 page (`6b04a687fd391eebcde0e824`); its main got `data-barba="container"` and `data-barba-namespace="not-found"` like the other pages. Header and footer stay (Harvey, Nov 23 2026; Figma shows neither).

Structure: `.not-found-inner > .nf-ellipse (svg path.nf-ellipse-path) + .nf-content[data-reveal-group] > (.nf-head > (.nf-brand > .nf-logo (logo embed) + h1.nf-title.g-display) + div > (p.nf-label.g-p-base + p.nf-text.g-p-base)) + a.nf-button > (.nf-icon (arrow, turned) + .nf-button-label.g-p-base)`.

- Props: Title ("404"), Label ("Page not found", shown in capitals), Text, Button Text ("Back"), Button Link (`/`).
- Own `nf-*` classes (Harvey, Nov 23 2026: not shared with the form success screen), same layout as that screen: at least the screen height, content centered with 120 top and bottom padding, logo 127px, 64 logo to title, 32 title to text, 48 text to button. Title 96 to 120 (`.nf-title.g-display` combo), label black medium, text gray and balanced, button solid black 240px with the lime arrow. Ellipse 996 to 1422px wide, centered, line-art; the background is the page's lavender gradient.
- Script (`blocks/not-found.js`): draws the ellipse once in view (Footer CTA's draw, start -6, 1.75s signature; reduced motion shows it drawn). The Back button (`data-barba-prevent`, so Barba leaves it alone) goes back one page when you came from another page on the site (a Barba history entry, or a same-site referrer), otherwise it goes to Button Link through the normal transition (`barba.go`), or a plain load without Barba.
- Tested in a mock served over http with the built bundles: the ellipse draws, Back from a direct visit goes to the link, Back after arriving from another page returns to it, no console errors.


Code embed named **Rich Text Styles** (element `c13da5c5-973e-7fa3-17dc-0431f77bb5ce`) directly inside the **Global Styles** component (`801be0e3-8006-2643-8506-bcdc5de79a9e`, its fifth child, after Frontend styles; was its own component until Rich, Nov 2026), so it loads on every page and the Designer shows styled rich text (Rich, Nov 2026: insight styles live in Webflow, not the repo). One embed with a `<style>` block, all values from the Figma "Insight wysiwyg styles" frames (`I3641:122955;3641:130203` desktop, `3641:122896` mobile), using the type and color variables:
- `.g-rich-text` (add as a combo on any Rich Text element): paragraphs `p-base` in text/secondary, links text/primary with a matching underline, bold text text/primary (black) (Rich, Nov 2026); H2 the `h2` tokens (40 to 28), H3/H4 the `h3` tokens; lists 20px, line height 40 to 32px, 1.875rem indent; images full width, radius base, caption `p-sm` black 12px below, full width on one line (Webflow's `display: table-caption` is reset to block, it shrank captions to a word per line); quotes a sand box (padding 72/64/64 to 64/32/56, `quote-1` 28 to 20, centered) with the logo mark drawn under the text by CSS (`::after` mask). Spacing between blocks: 32px by default, 64 around lists, 96 around images, 120 to 96 before H2s and around quotes, 32 after any heading. First block has no top margin. Bold inside headings (and FAQ questions) has no effect: `strong`/`b` there inherit the heading weight (Rich, Nov 2026; the global `strong` is 500, so bolding a heading made it lighter).
- Bold is Graphik Medium (`b, strong { font-weight: 500 }`, first rule of the embed, sitewide; Rich, Nov 2026): only Regular (400) and Medium (500) Graphik are uploaded, so Webflow's default bold (700) made the browser fake a bold on top of Medium, which looked smeared in the Designer. The repo's `global.css` already set 500 for the live site; the embed makes the Designer match.
- Content warnings (Rich, Nov 2026): in the Designer (`html.wf-design-mode`) and, for the blog article body (`.ia-body`), on the live site too (Rich, Nov 2026: visible to every visitor; the FAQs warnings stay Designer only because the live page rebuilds the FAQs and drops bad rows), bad structure gets a 4px red bar in the left margin over a light red wash (a little wider than the element) and a solid red pill with a white dot at the end of the heading (top left corner on images) with a short label (Rich, Nov 2026, replaced the dashed outline and black pill): Use H2, not H1 (the post title is the page H1); Add an H2 above this (H3 before any H2); Add an H3 above this (H4 with no H3 above it or right after an H2); Use H2, H3 or H4 (H5/H6); Empty heading; Add alt text (images). In the FAQs field: Make this an H3, Hidden, add a question above (text before the first question), Add an answer. CSS sibling rules, so a skipped level is caught in those common cases, not every possible order.
- FAQ accordion look for Insight Article (`.ia-faq*`, built by JS, see below) and the Final Thoughts default/custom swap (`[data-ift]`, see below).
- To change these styles, edit the Rich Text Styles embed inside Global Styles (Designer), not the repo.
- Careers Content uses plain `g-rich-text`, same as Insight Article (Harvey, Nov 19 2026; its own overrides embed was removed).

## Insight Article

Section (Class `insight-article`, Theme light, Background transparent, Top and Bottom None, named "Insight Article") > component **Insight Article Inner** (`45c56110-3a79-de64-7daf-9474c95e166a`, group 4 - Section Partials). Blogs Template, after Hero Insight Detail. Figma `3641:122955` desktop, `3641:122896` mobile. Old site: `article-rich`.

Structure: `.insight-article-inner[data-reveal-group] > (Rich Text .ia-body.g-rich-text) + (.ia-faqs[data-ignore][data-reveal-group] > h2.ia-faqs-title.g-h2 "FAQs" + Rich Text .ia-faqs-list.g-rich-text[data-reveal-group-nested])`.

- Props (bound on the template): Article (rich text, Blogs Article), FAQs (rich text, Blogs FAQs).
- Layout: 840px column (`52.5rem`) centered, 96px below the hero image (a margin, not padding, so the reveal trigger is where the article starts), 160 to 96px bottom padding; FAQs 120 to 96 below the article, title with a line-art rule 40px under it, 32px to the first question.
- FAQs (Rich, Nov 2026: written per post, any number): editors write each question as a Heading 3 with the answer as paragraphs under it in the post's **FAQs** field. `blocks/insight-article.js` turns that into the shared accordion (`data-accordion="single"`, rows `.ia-faq.g-accordion-item` with the `g-accordion-*` panel classes): question 20px, answer `p-base` full column width (the shared `.g-accordion-body` 25.5rem max width and top padding are overridden) with 160px right padding on desktop per Figma (none on phones). Motion matches the home FAQ block (Rich, Nov 2026): each row ends in a 1px line-art rule (`.ia-faq-line`, added by the JS) whose 2px lavender fill (`.ia-faq-fill`) draws left to right when the row opens, hovering a question moves the fill to that row (mouse only), the plus rotates into a minus, and the answer doesn't fade or move: the panel clips and the rule uncovers it. 0.7s signature; none with reduced motion. It also adds FAQPage structured data (JSON-LD) for the post. Headings with no answer are skipped. Empty field: the whole FAQs block hides (`.ia-faqs:has(.w-dyn-bind-empty)`). The Designer shows the raw headings and paragraphs.
- Motion: V1 (Rich, Nov 2026): the article fades up as one block. The FAQs are their own reveal group like the home FAQ (Rich, Nov 2026): `.ia-faqs` has `data-ignore="true"` (skipped by the article group) and `data-reveal-group`, the list has `data-reveal-group-nested`, so the FAQs title and then each question row fade up one by one (0.1s apart) when the block reaches the trigger. Works because blocks mount before Reveal, so the rows already exist.

## Insight Final Thoughts

Section (Class `insight-final-thoughts`, Theme light, Background transparent, Top and Bottom None, named "Insight Final Thoughts") > component **Insight Final Thoughts Inner** (`51ce5cb7-bde2-839e-aa93-367d3f59fad6`, group 4 - Section Partials). Blogs Template, after Insight Article. Figma `I3641:122955;3641:122094` desktop, `3641:122114` mobile (annotation "default statement Or custom message").

Structure: `.insight-final-thoughts-inner > .ift-card > .ift-content[data-reveal-group] > (.ift-head > .ift-logo[aria-hidden] (embed, lavender mark) + h2.ift-title.g-h2[data-ift=custom] + h2.ift-title.g-h2[data-ift=default] ("Final" + span.ift-serif "thoughts"; `.ift-title` is a wrapping flex row with `align-items: baseline` so the serif word sits on the same baseline, Rich, Nov 2026)) + (.ift-text > p.ift-para.g-p-base[data-ift=custom] + p[data-ift=default]) + .ift-cta[data-ift=custom] > Button + .ift-cta[data-ift=default] > Button ("Have a project in mind?", /lets-talk)`.

- Default content is the Figma copy (the paragraph is Figma's placeholder text for now). Each part can be overridden per post (Rich, Nov 2026): Blogs fields **Final Thoughts Title**, **Final Thoughts Paragraph**, **Final Thoughts CTA Text** and **Final Thoughts CTA Link** (group "Final Thoughts"), bound to the component props Title, Paragraph, CTA Text, CTA Link. When a field is filled, its custom element shows and the default after it hides; empty, the default shows (`[data-ift]` rules in Rich Text Styles, using Webflow's `w-dyn-bind-empty`). The custom button shows only when CTA Text is set; set the link with it. A custom title is plain (no serif word).
- Layout: sand card, radius base, padding 96/64 to 64/32, items 40px apart (logo to title 32), logo tile 55.6px black with the lavender mark; title `h2` tokens with "thoughts" in the serif italic; section bottom 120 to 64px.
- Motion: one reveal group (head, text, button).

## Grid Insights Listing

Section (Class `grid-insights-listing`, Theme light, Background transparent, Top and Bottom None, named "Grid Insights Listing") > component **Grid Insights Listing Inner** (`d7b9072e-bc86-4e82-f377-986e6cf16c40`, group 4 - Section Partials). Figma `3637:102853` + `3087:96516` desktop, `3641:108813` + `3089:112489` mobile. Insights page.

Structure: `.grid-insights-listing-inner[data-reveal-group] > .gil-head > p.gil-label.g-p-base "Latest"` + Collection List (Blogs, Date Published newest first, 9 per page, paginated) `> .gil-list[data-reveal-group-nested][fs-list-element=list][fs-list-load=more] > .gil-item > a.gil-card.g-card[data-cursor-text="Read more"] > (.gil-media.g-card-media > img.gil-image (Thumbnail)) + .gil-text > (p.gil-category.g-p-base (Category > Name) + h3.gil-name.g-h3 (Name) + p.gil-link.g-p-base[aria-hidden] "Read more")` + pagination `.gil-pagination > .gil-prev (hidden) + .gil-more.g-p-base "Load more"`.

- Layout: head with a 1px line (border/default) 64px above the cards; 3 columns 24px apart, rows 64 to 120 apart; one column at 767 and below. Shapes by position (Figma note): 5:4, 4:5, 5:4, 4:5... (`.gil-list > :nth-child(even) .gil-media` in `blocks/grid-insights-listing.css`). Load more: grey pill (10% black, 16 / 32 padding; lavender on hover, 0.4s neutral, mouse only), centered, 64 to 120 below the last row; section bottom padding 64 on phones, 0 on desktop.
- Load more (Rich, Nov 2026): Finsweet Attributes v2 list (`fs-list-load="more"` on the list, Webflow's pagination Next button is the trigger). The script is loaded by `blocks/grid-insights-listing.js` only when this block is on the page (so only on Insights), not in page settings: with Barba, page-settings scripts don't run when you arrive from another page. The script tag is created with `document.createElement` (a `<script>` added as HTML text never runs). On later visits the block calls `FinsweetAttributes.modules.list.restart()`; leaving destroys it. The Load more link has `data-barba-prevent="self"` in Webflow, otherwise Barba takes the click and navigates to `?page=2` (Rich, Nov 2026). Tested on the live page: 9 posts, click, 18 posts, URL stays /insights.
- Motion: solo group (`SOLO` in `site/reveal.js`): "Latest" and each card reveal at 85%, like the work cards (`TRIGGER.overrides`) (Rich chose per card over V1's one fade). Cards added by Load more reveal like the rest, each when it reaches 85% (Rich, Nov 2026: they used to all play at once). A MutationObserver on `.gil-list` hides each new card before it's painted (fixes the flash of cards showing, vanishing and then animating) and an IntersectionObserver plays it (fade up 4rem, 1.5s expo.out; cards arriving together stagger 0.1s). Images have `decoding="async"`. Card images with a srcset get a `sizes` from the block JS (`SIZES`, also on Load more cards), since Webflow writes `100vw` for CMS images and rejects a `sizes` attribute (Image Width and a custom `img` element were tried, Nov 2026). It is per card shape and assumes 16:9 thumbnails (the V1 ones are 1920 x 1080): `object-fit: cover` crops a wide image into the card, so the file must be wider than the card. 5:4 cards: `(max-width: 767px) calc((100vw - 2.5rem) * 1.42), 43vw`; 4:5 cards (even items): `... * 2.22), 67vw` (Rich, Nov 2026: the 4:5 cards looked pixelated when sized by card width). Measured: 1115 wide 500w / 800w, 1440 800w / 1080w, retina 1600 to 2160w. With 16:9 sources the 4:5 cards on phones and very large retina screens stay slightly soft even at the original; square 1500 x 1500 thumbnails fix that. The first two rows start loading before the JS runs, so they keep Webflow's pick on first load. Images get a srcset only when uploaded in the CMS (API imports reuse the existing file and don't); all posts were re-uploaded by Rich, Nov 2026. The blog images are 1920 to 4800px wide with no responsive versions (imported from V1), which is the main remaining cost when cards load; smaller uploads fix it. Touch: underlined "Read more"; mouse: cursor bubble and image inset.

## Work Hero Full Bleed

Section (Variant No container, Class `work-hero-full-bleed`, Theme dark, Background transparent, Top and Bottom None, named "Work Hero Full Bleed") > component **Work Hero Full Bleed Inner** (`8eacc430-3bc4-4ef6-7c5c-3070f0f1a355`, group 4 - Section Partials). Figma `2928:83062` + `5054:20711` desktop, `2928:83171` + `2928:83172` mobile. First section of every work detail page (Work Detail Template, `6afe2bafebb9cb1a86d17cdd`, in the `work` folder); set the page's Header Theme to dark.

Structure: `.work-hero-full-bleed-inner > (.whfb-text.g-container > h1.whfb-title.g-display[data-reveal=words] + p.whfb-intro.g-p-base[data-reveal=lines]) + figure.whfb-media[data-reveal=fade][data-theme-surface=dark] > (.whfb-media-inner > img.whfb-image[fetchpriority=high] + img.whfb-image-mobile[loading=lazy] + video.whfb-video[data-autoplay-video]) + .whfb-dark[aria-hidden]`.

- Props: Title (must match the page Name and the case study Name), Intro, Image, Mobile Image, Alt (both images), Video (optional direct MP4, plays muted in a loop over the image while on screen, global Media module).
- Variants: **One Image** (base, the Image at every size) and **Mobile Image** (`dccd0c7e-bb93-0a26-4e2d-86299209933c`, 767 and below shows the Mobile Image instead). The mobile image is lazy, so it never downloads in the base variant.
- Layout (Figma): text in the container, top padding 178 to 210 (nav included, same as Hero Insight Detail), title to intro 24 to 32, text to media 48 to 96, intro max 31.875rem in `text/secondary`. Media full bleed, shape 1440 x 950 (`144 / 95`), 767 and below 393 x 314, cover crop, black behind.
- Motion (V1 `case-header`): title words rise, intro lines, media fades up 1em as the page intro. Scroll (`blocks/work-hero-full-bleed.js`, V1 `initCaseParallax`): from the media top at the screen top to its bottom at the screen top (scrubbed), `.whfb-media-inner` moves `yPercent` 0 to 50 and `.whfb-dark` goes 0 to 0.5 opacity, `parallax` ease. Off with reduced motion. The section turns off `contain: paint` (`blocks/work-hero-full-bleed.css`) so the fade-up isn't clipped at the bottom.

## Work Overview Two Column

Section (Class `work-overview-two-column`, Theme light, Background transparent, Top and Bottom None, named "Work Overview Two Column") > component **Work Overview Two Column Inner** (`0786a7f2-1c90-92c2-5224-67752d8c76b9`, group 4 - Section Partials), its **Stats** slot holds **Work Overview Stat** (`ff219a9b-9654-e10d-8e6a-f3388b882d24`, props Value, Label). Figma `2928:83065` desktop, `2928:83175` mobile. Second section of the work detail page.

Structure: `.work-overview-two-column-inner > .wotc-content[data-reveal-group] > (.wotc-main > p.wotc-eyebrow.g-eyebrow "Key takeaway" + p.wotc-lead.g-quote-1 + slot.wotc-stats Stats + .wotc-cta > Button (Nav variant, "View live site")) + (.wotc-services > p.wotc-eyebrow.g-eyebrow "Services" + Collection List)`. Stat: `.wotc-stat > p.wotc-stat-value.g-h1 + p.wotc-stat-label.g-p-base`.

- Props: Takeaway, Show Live Site (hides the button), Live Site Link (opens in a new tab).
- Services (CMS, Figma note "check box + change order in CMS"): Collection List of Case Studies, limit 1, filter Name equals Current page > Name; inside it a nested list of that item's Services field, sorted by Order, each `p.wotc-service.g-p-base` (Name, `text/secondary`). Components can't hold a CMS-bound list through the API, so it is pasted into `.wotc-services` in the Designer.
- Layout 768 and up: two columns, the main column grows up to 57.0625rem (913px) plus the 4rem gap, so Services (10.6875rem, 171px) starts at 1057px at 1440 like Figma, not at the right edge (Rich, Nov 20 2026); 1px `neutral/hairline` (#e5e5e5) divider under the content. Stats in a wrapping row, centered under each other's numbers. 767 and below: stacked, Services under the button, no divider, stats left-aligned, numbers uppercase (Figma), lead at full opacity (0.8 on desktop).
- Fluid 393 to 1440: top padding 48 to 120, bottom (above the divider) 64 to 120, stats gap 64 to 96 (rows 32), stats to button 32 to 96, number 48 to 56 (`g-h1` combo override).
- Spacing update (Figma `NztXxlg0nfuJ3PM5Y8OE0F` node `5491:30486`, Rich, Nov 20 2026): lead max 46rem (736px, four lines like Figma; was 870px), eyebrow to lead 1rem, lead to stats 52 to 76px, number to label 0.5rem, Services eyebrow to list 1.75rem. Figma trims the eyebrow, lead and numbers to their cap height and baseline, so these margins are smaller than Figma's gaps; at 1440 the visible gaps measure 32, 96, 16 and 32 like Figma.
- Motion (V1 `case-intro`): one reveal group, the main column then Services. No block JS.
- Always white (Rich, Nov 21 2026): only the hero above it is dark, so this section never fades from black. `blocks/work-overview-two-column.css` gives the section a white background and pins the four theme variables to their light values (white, black, sub-copy, hairline) on the section itself, so its text, secondary text and bottom line (`.wotc-content` border, `border/default`) are light-theme from the first pixel while the page behind is still dark. The nav still switches at the section's top as before. Its `margin-bottom` is 0 (sections normally overlap the next by 1px to hide seams): with the next section now opaque white, that 1px overlap hid the bottom line.

## Work Stats Bars

Section (Class `work-stats-bars`, Theme light, Background transparent, Top and Bottom None, named "Work Stats Bars") > component **Work Stats Bars Inner** (`1653523f-85b9-64a6-ab0b-de37c3b27bbd`, group 4 - Section Partials), its **Bars** slot holds **Work Stats Bar** (`1a414bd4-79f4-37a7-e22a-6de0ab90d28e`). Figma `5032:12389` desktop, `5032:12455` mobile ("Business impact").

Structure: `.work-stats-bars-inner > .wsb-content[data-reveal-group] > p.wsb-eyebrow.g-eyebrow + slot.wsb-list Bars`. The group sits on `.wsb-content`, not on the padded inner, so it doesn't start early (Rich, Nov 21 2026). Bar: `.wsb-item > (.wsb-text > p.wsb-value.g-h1 + p.wsb-label.g-p-base) + .wsb-bars[aria-hidden] > .wsb-bar-before[data-wsb-size] + .wsb-bar-after[data-wsb-size]`.

- Inner props: Eyebrow (default "Business impact"). Bar props: Value, Label, Before and After (numbers, 0 to 100 percent of the bar width; Before 0 hides the grey bar).
- Layout 768 and up: bars in one row, each `flex: 1 1 0` so 1 to n fill the width, gap 4rem. 767 and below: stacked (gap 2rem), bars max 12.5625rem wide, 1px `border/default` line on top.
- Bars: 1.5rem tall, 0.25rem apart, right corners 0.375rem, Before `neutral/line-art`, After `brand/lavender`.
- Fluid 393 to 1440: top and bottom padding 64 to 120, number to label 8 to 16, text to bars 8 to 32, number 32 to 56 (`g-h1`). Eyebrow to bars 2.5rem.
- Motion (Rich, Nov 21 2026): the reveal group fades the eyebrow, then the whole list 0.1s later (items no longer move on their own). `assets/js/blocks/work-stats-bars.js` only grows the bars: when `.wsb-content` reaches 75% of the screen (same as the reveal), item 1's bars start 0.2s in, item 2's 0.2s later, then item 3 (`BAR.stagger`), each 1.4s `signature`, After 0.15s after Before. Width, not clip-path, so the rounded end shows the whole way. Reduced motion or already scrolled past: everything shows at once.
- Designer: the "Designer styles" embed in Global Styles sizes the bars from `data-wsb-size` (`attr()`), so the Designer shows real lengths, and lays the items out in a row even if the Designer drops the slot wrapper (rules now key on `.wsb-content`).
- Always white (Rich, Nov 21 2026), like Work Overview Two Column: `blocks/work-stats-bars.css` gives the section a white background and pins the theme variables to their light values, so it never fades from the hero's black.

## Work Full Bleed Media

Section (No container, Class `work-full-bleed-media`, Theme light, Background transparent, named "Work Full Bleed Media") > component **Work Full Bleed Media Inner** (`be4d2119-6eaf-8239-7a8e-c303e33ed22d`, group 4 - Section Partials). Was Work Image Full Bleed (`work-image-full-bleed-inner`, `wifb-`); renamed and made image or video by Rich, Nov 20 2026. Used twice on Soundhound.

Structure: `figure.work-full-bleed-media-inner[data-reveal="fade"] > .wfbm-media > img.wfbm-image + video.wfbm-video[data-autoplay-video]`.

- Props (group Media): Image (also the video poster), Alt, Video (optional direct MP4, plays muted in a loop over the image while on screen, global Media module). The Mobile Image prop, element, class and variant are gone (Rich: not needed).
- Edge to edge, `width: 100%; height: auto`, so the block is as tall as the image (no crop). The root is relative so the video covers the image exactly (`object-fit: cover`, opacity 0 until playing). Corners 0.25rem at 767 and below.
- Motion: fade reveal. A Work Hero Full Bleed style scroll parallax (no dark overlay) was built and then disabled (Rich, Nov 21 2026): `PARALLAX.enabled: false` in `assets/js/blocks/work-full-bleed-media.js`; set it to `true` to turn it on. When on: `assets/js/blocks/work-full-bleed-media.js` moves `.wfbm-media` `yPercent` 0 to 50 inside the clipped figure, scrubbed from the figure's top at the screen top to its bottom at the screen top, `parallax` ease (values in `PARALLAX`). The gap it opens is always above the screen. Off with reduced motion.

## Work Media Parallax

Replaced Work Image Full Bleed on Karat (Rich, Nov 20 2026; that block lives on as Work Full Bleed Media). Section (No container, Class `work-media-parallax`, Theme light, Background transparent, Top and Bottom None, named "Work Media Parallax") > component **Work Media Parallax Inner** (`94edf1ad-6c48-fee0-ca3c-5b4cbd1eae54`, group 4 - Section Partials). Figma `Fo86MQBEKrSDxzkz08UdlS` node `11287:6503` (Module 1 of the new detail page listing).

Structure: `.work-media-parallax-inner[data-bg-color] > .wmp-stage > img.wmp-pattern.is-top + img.wmp-pattern.is-bottom + 3 x (.wmp-item.is-first|is-second|is-third[data-reveal="fade"] > .wmp-frame > img.wmp-image + video.wmp-video[data-autoplay-video])`.

- Five assets: Top Pattern and Bottom Pattern (decorative grid images, alt empty, `aria-hidden`), then Media 1 (large centered), Media 2 (small card on the right), Media 3 (bottom left, touches the left edge). Each media has Image, Alt and Video (optional direct MP4). With a video, the image is its poster and the video loops muted over it while on screen (global Media module, like Accordion with media). Without one it is just the image.
- Background (Webflow only, Rich, Nov 20 2026; replaces the `data-bg-color` attribute, the "Background colours" Global Styles embed and `Global.handleBgColors`, all removed): the first child of the root is a **Background Layer** instance (`0fc1b51f-b3f8-671e-2513-9a12d9a477af`, group 3 - Layout Partials): a single Code Embed `.bg-layer[aria-hidden]` (absolute, inset 0, z-index 0, no pointer events, no wrapper) with `<div style="background-color: [Background]; width: 100%; height: 100%;"></div>`, the Background prop inserted with Add field in the Designer (the API cannot write that token). Background is a hex colour (default `#f8f7f2`); Work Media Parallax's own Background prop (hex, Karat `#00BCC2`) is passed through to it, so the colour shows live in the Designer. The colour fills the whole section, spacers included: the inner is not positioned, and the Section's No container variant makes `.g-container` `display: contents`, so the layer's containing block is `section.g-section` (relative, `contain: paint`). `.wmp-stage` has `z-index: 1`. Vertical spacing comes from the Section's Top and Bottom props, not the inner (Rich, Nov 20 2026). Reuse Background Layer in any block that needs a per-instance colour: first child of the inner, inner left unpositioned, Section on No container, content z-index 1.
- Layout: one fixed composition from the 1440 Figma frame (1440 x 1446 including the 160 top and bottom padding), scaled with the width at every size (Figma: "scale down for mobile"). `.wmp-stage` is `aspect-ratio: 1440 / 1446`, max 90rem, centered; everything inside is placed in percent of the stage, media keep the Figma ratios (893:502, 374:470, 840:473) with the asset covering the frame. Corners 2 to 6px fluid. Above 1440 the composition stays 1440 wide and the background colour fills the rest.
- Motion: the patterns and the block itself never animate (Rich, Nov 20 2026). The whole stage fades up as one (`data-reveal="fade"` on `.wmp-stage`, like the other media blocks; the per-media fades were removed, Rich, Nov 21 2026). Desktop only (992 and up, not with reduced motion), each `.wmp-frame` moves at its own speed while the stage crosses the screen (`blocks/work-media-parallax.js`). Values are in `PARALLAX` at the top of the file: `items` gives the start and end `yPercent` of each media (of its own height; first 4 to -4, second 14 to -14, third 8 to -8), plus the scroll range (`top bottom` to `bottom top`), scrub and ease. `scrub: 1` (Rich, Nov 20 2026) makes the media catch up to the scroll over about a second instead of locking to it, for a softer feel; raise it for more lag, `true` for none. At the middle of the range every media sits exactly where Figma puts it. The reveal moves `.wmp-stage` and the parallax moves `.wmp-frame`, so they never fight. The block also sets `sizes` on the images.

## Work Media Showcase

Section (No container, Class `work-media-showcase`, Theme light, Background transparent, Top and Bottom None, named "Work Media Showcase") > component **Work Media Showcase Inner** (`e68c3e5a-a090-64a0-815a-cf132153de65`, group 4 - Section Partials). Figma `Fo86MQBEKrSDxzkz08UdlS` node `11287:2195` (Module 2, a long homepage capture on a colour panel). Added to Karat (Nov 20 2026; drag it into place).

Structure: `.work-media-showcase-inner > Background Layer + .wms-frame[data-reveal="fade"] > img.wms-image + video.wms-video[data-autoplay-video]`.

- Props: Background (hex, default `#f8f7f2` like Work Media Parallax, passed to Background Layer), Image, Alt, Video (optional direct MP4, loops muted over the image, global Media module).
- Layout: the frame is 73.9583% of the width, max 66.5625rem (1065px), centered, as tall as the image (no crop), corners 2 to 6px fluid. Vertical spacing comes from the Section's Top and Bottom props (Figma has 120). The inner is not positioned, so the Background Layer fills the whole section, spacers included (see Work Media Parallax); the frame has `z-index: 1`.
- Motion: the frame fades up (`data-reveal="fade"`). No block JS. `blocks/work-media-showcase.css` turns off the section's `contain: paint` and vertical clipping and the inner no longer clips (Rich, Nov 21 2026), so the rising frame isn't cut off at the section edge, same as Work Media Two Column.

## Work Media Two Column

Section (No container, Class `work-media-two-column`, Theme light, Background transparent, named "Work Media Two Column") > component **Work Media Two Column Inner** (`73fd5b2b-3d24-c95f-6ef7-3a19dbf37ce6`, group 4 - Section Partials). Figma `Fo86MQBEKrSDxzkz08UdlS` node `11287:6446` (Module 6, two panels side by side). Added to Karat (Nov 20 2026; drag it into place).

Structure: `.work-media-two-column-inner > Background Layer + .g-container > .wmtc-grid[data-reveal-group] > 2 x .wmtc-frame > img.wmtc-image + video.wmtc-video[data-autoplay-video]`.

- Props: Background (hex, default `#f8f7f2`, passed to Background Layer); Media 1 and Media 2, each Image (cover crop), Alt, Video (optional direct MP4, loops muted over the image, global Media module).
- Layout: two equal columns in the global container, 628 x 720 at 1440 (`aspect-ratio: 628/720`), gap 12 to 24px fluid, corners 2 to 6px. At 767 and below they stack (Figma: "VERTICAL STACK"). Vertical spacing comes from the Section's Top and Bottom (Figma has 120). The inner is not positioned and `.g-container` is a sibling of the Background Layer, so the colour fills the whole section; `.wmtc-grid` has `z-index: 1`.
- Motion: one reveal group on `.wmtc-grid` (no padding), so the panels come up staggered, left then right 0.1s later (Rich, Nov 21 2026; was a fade on each panel). No block JS. `blocks/work-media-two-column.css` turns off the section's `contain: paint` and vertical clipping (like Work Hero Full Bleed), and the inner no longer clips, so panels rising from 4em below aren't cut off at the section edge; the Background Layer still fills only the section (the section stays `position: relative`).

## Work Media Contained

Section (No container, Class `work-media-contained`, Theme light, Background transparent, named "Work Media Contained") > component **Work Media Contained Inner** (`61cc9352-5d52-ab84-77bf-73d3a402e7fe`, group 4 - Section Partials). Figma `Fo86MQBEKrSDxzkz08UdlS` node `11287:6492` (Module 7, a 1280 x 731 page capture; Rich wants it strictly 16:9). Added to Karat (Nov 20 2026; drag it into place).

Structure: `.work-media-contained-inner > Background Layer + .g-container > .wmc-frame[data-reveal="fade"] > img.wmc-image + video.wmc-video[data-autoplay-video]`.

- Props: Background (hex, default `#f8f7f2`, passed to Background Layer), Image (cover), Alt, Video (optional direct MP4, loops muted over the image, global Media module).
- Layout: the frame fills the global container (1280 at 1440) and is locked to 16:9 (`aspect-ratio: 16/9`, image and video cover-cropped), so it scales down with the width on mobile. Corners 2 to 6px. Vertical spacing comes from the Section's Top and Bottom (Figma has 120). Background fills the whole section as in Work Media Showcase; the frame has `z-index: 1`. Differs from Work Media Showcase in width (container vs 1065 centered) and the fixed 16:9 crop.
- Motion: the frame fades up (`data-reveal="fade"`). No block JS. `blocks/work-media-contained.css` turns off the section's `contain: paint` and vertical clipping and the inner no longer clips (Rich, Nov 21 2026), so the rising frame isn't cut off, same as Work Media Showcase and Two Column.

## Work Quote Centered

Section (default container, Class `work-quote-centered`, Theme light, Background lavender, Top and Bottom 3xl / 120, named "Work Quote Centered") > component **Work Quote Centered Inner** (`e13670f2-834e-7074-60f9-605c9b96b2d6`, group 4 - Section Partials). Figma `NztXxlg0nfuJ3PM5Y8OE0F` nodes `2928:83164` desktop, `2928:83268` mobile (annotation: "Option to have 1 testimonial"). Added to Karat (Nov 21 2026; drag it into place).

Structure: `.work-quote-centered-inner > figure.wqc-figure[data-reveal-group] > blockquote.wqc-quote > p.wqc-text.g-quote-1` + `figcaption.wqc-person > img.wqc-avatar + p.wqc-name.g-h4 + .wqc-role.g-eyebrow > p.wqc-role-text (Role) + p.wqc-sep[aria-hidden] "|" + p.wqc-role-text (Company)`.

- Props: Quote (multiline), Photo (64px round, decorative alt since the name follows), Name, Role, Company. One testimonial per page; for several use Content testimonials.
- Layout: centered, quote 846px wide (`.wqc-figure` max 55.375rem with 1.25rem side padding, which gives the 40px mobile inset in Figma on top of the 20px container padding). Quote 1 type (28 to 20px, Toolkit). Role row is `text/primary` (eyebrow is secondary by default), bar at 0.2 opacity, 8px each side.
- Spacing, measured with live Graphik metrics (ascent 1em, descent about 0.27em) because Figma trims text to cap height and baseline: quote to photo 56 desktop / 64 mobile visible, `margin-top: clamp(2.7375rem, 3.7263rem - 1.0984vw, 3.4563rem)` on `.wqc-person`; photo to name 24; name to role 24 visible, `margin-top: 1.225rem`.
- Height: Figma desktop is 810 tall at 1440 with the content centered, mobile is 120 top and bottom. The inner has `min-height: 35.625rem` (570px: 810 minus the Section's 120 + 120; no vw, Rich, Nov 21 2026, was `calc(56.25vw - 15rem)`) and centers the figure; 991 and below the min-height is 0 and the content sets the height. Above 1440 it grows with the root font size like everything else. If Top or Bottom change, adjust it.
- Background lavender on the Section gives the white-to-lavender bottom fade (page gradients), as in Content testimonials.
- Motion: one reveal group (quote, then person). No block JS or CSS.

## Work Cards Three Column

Section (default container, Class `work-cards-three-column`, Theme dark, Background lavender, Top and Bottom 4xl / 160, named "Work Cards Three Column") > component **Work Cards Three Column Inner** (`e98db051-4d6b-9482-bb95-92fc9c6856b9`, group 4 - Section Partials), a copy of Work Listing Inner. Figma `NztXxlg0nfuJ3PM5Y8OE0F` nodes `3628:102327` desktop, `3628:102358` mobile ("See our work", end of a work detail page). Added to Karat (Nov 21 2026; drag it into place) with Camunda, Arkestro and Soundhound.

Structure: `.work-cards-three-column-inner[data-reveal-group] > .wctc-head > Title` + collection list (Case Studies) `.wctc-list[data-reveal-group-nested] > item > a.wl-card.g-card` (same card as Work Listing: media, hover video, name, description, touch-only "View case study") + `.wctc-cta > Button (White)`.

- Props: Title (rich text, default "See our work"; italicize "work" in the Designer, the API can't), Button Text ("View all work"), Button Link (/work), Items (Case Studies, selected items: pick 3, not the current project).
- Layout: one row of three, `minmax(0, 409fr) minmax(0, 409fr) minmax(0, 385fr)` (Figma 409 / 409 / 385 at 1440), 40px apart, top aligned; one column at 767 and below, 96px apart. Shapes by position in `blocks/work-cards-three-column.css`: 5:4, 16:9 (Work Listing default), 3:2, same on mobile. Card spacing, type and hover come from the shared `wl-` card classes.
- Fluid 393 to 1440: title to cards 64 to 96 (`.wctc-head`), cards to button 120 (`.wctc-cta`). Figma section padding is 160 desktop / 120 mobile; Top and Bottom are set to 4xl (160) since there is no 160 → 120 spacer yet.
- Background lavender on a dark section gives the black to purple bottom fade (page gradients), like Work Listing.
- Motion: one reveal group (title, cards staggered, button). No block JS; `blocks/work-cards-three-column.css` also hides the touch-only link for mouse users like Work Listing.

## Work Carousel Centered

Section (No container, Class `work-carousel-centered`, Theme light, Background transparent, named "Work Carousel Centered (Large)" / "(Small)") > component **Work Carousel Centered Inner** (`ce1f1613-7a57-2168-2537-edf15d154d2e`, group 4 - Section Partials); its **Slides** slot holds **Work Carousel Slide** (`3d7a64b5-f2f7-6170-fb75-0740d004997a`). Figma `Fo86MQBEKrSDxzkz08UdlS` nodes `11287:5646` (Module 4, Large) and `11287:7328` (Module 5, Small). Both added to Karat (Nov 20 2026; drag into place, 3 and 6 empty slides).

Structure: `.work-carousel-centered-inner > Background Layer + .wcc-main[data-reveal-group][role=region][aria-roledescription=carousel][aria-label="Project images"] > (.wcc-viewport[data-carousel-viewport] > slot.wcc-track[data-carousel-track][data-reveal-group-nested][data-reveal-order=center] Slides) + .g-carousel-controls (shared arrows and dots, see Carousel controls)`. Slide: `.wcc-slide > figure.wcc-frame > img.wcc-image + video.wcc-video[data-autoplay-video]`.

- Props: Background (hex, default `#f8f7f2`, passed to Background Layer). Slide: Image (cover), Alt, Video (optional direct MP4, loops muted over the image).
- **Size** variant on the inner: **Large** (base) slides 1065 x 596 at 1440, 48 apart; **Small** (`3f26c76f-2eb8-680f-86e4-fc3de238e664`) 531 x 474, 24 apart. The size lives on the track, not the slide: `.wcc-track` is a one-row grid whose `grid-auto-columns` and `grid-auto-rows` set the slide width and height (`min(73.9583vw, 66.5625rem)` and that times 0.5596 for Large; `min(36.8663vw, 33.1797rem)` and times 0.8931 for Small), so slides need no variant of their own. Everything scales with the width on mobile (Figma: "scale down for mobile"). Corners 2 to 6px. Slides to controls 32 to 64px. Vertical spacing comes from the Section's Top and Bottom.
- Behavior (`blocks/work-carousel-centered.js`, Nov 20 2026): endless centered loop, the same as Team carousel. Both blocks now share `helpers/loop-carousel.js` (dots, arrows, `data-carousel-scrollable`) on top of `helpers/loop-slider.js`, so the first slide starts centered with the last one peeking on the left, copies are added when the slides don't fill the screen, drag and throw snap to slides. Verified in a test page at 1440: slide 1 at x 188, slide 2 at 1300, the looped last slide at -925 (Figma: 187.5, 1300.5, -925.5).
- Motion: one reveal group, slides enter from the centered one outward, then the controls.
- Designer ("Designer layouts" embed in Global Styles, Rich, Nov 20 2026): the slides show as a grid inside the container width (`--_spacing---container--max` and `--_spacing---container--padding`), not edge to edge: Large 2 columns at 1065:596, Small 3 columns at 531:474, gaps 2rem / 1.5rem; at 767 and below Large 1 column, Small 2. The Small rules key on the variant class `w-variant-3f26c76f-2eb8-680f-86e4-fc3de238e664` on the track. The loop only runs on the site.

## Work Text Half

Section (Class `work-text-half`, Theme light, Background transparent, Top and Bottom None, named "Work Text Half") > component **Work Text Half Inner** (`b6a55b67-e08d-3d77-b079-7fa491da6972`, group 4 - Section Partials). Figma `2928:83122` desktop, `2928:83217` mobile.

Structure: `.work-text-half-inner > .wth-content[data-reveal-group] > p.wth-eyebrow.g-eyebrow + h2.wth-title.g-h1 + p.wth-body.g-p-base`.

- Spacing (Figma `Fo86MQBEKrSDxzkz08UdlS` node `11287:2190`, Nov 20 2026): no row gap; title margin-top 1.25rem, body margin-top 1.5rem, so the visible gaps are 32 and 32 like Figma (which trims eyebrow and title to cap height and baseline). Width 39.25rem (628px).

- Props: Eyebrow, Title, Body (plain multiline text for now).
- Text column max 39.25rem (628px), left aligned; eyebrow and body `text/secondary`. 2rem between the three on all screens.
- Fluid 393 to 1440: top padding 64 to 120, bottom 64 to 80, title 32 to 56 (`g-h1`).
- Motion: one reveal group (eyebrow, title, body). No block JS. `blocks/work-text-half.css` turns off the section's `contain: paint` and vertical clipping (Rich, Nov 21 2026) so the rising text isn't cut off at the section edge.

## Consent (Finsweet Consent Pro)

Lives in `.consent_components` on the Home page (hidden; `fs-consent` clones it site wide). Styled with Webflow classes only, using palette variables. Visible on the published site only.

- Popup `.consent_banner`: white card, hairline border, base radius, max 26rem, bottom right. Accept is a lavender pill with black text and the global button arrows (`.consent_button-icon` x2 around `.consent_button-text`, lead one `is-lead`), Reject is a hairline pill, Preferences is an underlined text link (lavender underline, stays lavender on hover). "Powered by" link `.consent_banner_link` is hidden.
- Panel `.consent_prefs_form`: white, hairline border, max 36rem, blurred dark overlay. Toggles go black when on, lavender focus ring. Chevrons and close use the site thin stroke icons (1.5 stroke, currentColor).
- Floating bar `.consent_opt-in_open-prefs`: frosted pill like the cursor bubble (`rgba(234,233,232,.8)`, blur 0.625rem), lavender on hover. Icon only (Rich, Nov 2026): a circle as tall as the header "Let's talk" button (width = height = `--g-header-button-height`), cookie icon centered, the "Cookie Preferences" text kept for screen readers only (visually hidden in `consent.css`). Matches the header button: right edge on the container edge like the header actions (the burger on mobile, "Let's talk" on desktop), and its gap to the bottom of the screen equals the button's gap to the top. `site/header.js` (`handleButtonSpot`) measures the button on resize, ignoring the scroll-hide shift, and sets `--g-header-button-top`, `--g-header-button-right` and `--g-header-button-height` on `html`; `consent.css` uses them (fallback 1.25rem).
- Fades: Consent Pro fades the whole banner, panel and floating bar wrappers with opacity (300ms, set in the Consent Pro app). A fading parent switches off any blur inside it until the fade ends, so the panel overlay blur and the floating bar blur popped in. `consent.css` keeps the panel and floating bar wrappers at opacity 1 and animates the parts themselves. Panel opening: the overlay fades in (0.7s neutral) and the card fades and rises 2rem (0.5s). Panel closing: everything disappears at once, no exit animation (Rich, Nov 2026: the exit felt slow and odd; a rise without the fade felt odd too). Floating pill: fades in and out (0.7s neutral, the wrapper waits 0.7s before hiding).
- Type: all consent buttons, the Preferences link and the floating bar use the button weight and tracking variables (`weight/button`, `tracking/button`), 14px, 1.5 line height.
- Motion lives in `assets/css/theme/consent.css`: Accept hover copies the Button arrow slide (`--consent-shift` = arrow 1rem + gap 0.5rem, 0.7s signature); every other consent button fades its hover colors over 0.4s neutral, same as the Insights Load more button (Rich, Nov 2026); toggles and chevrons use 0.7s signature. Webflow classes hold no transitions. "Always active" pill padding 6 / 16.
