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
- Root font scaling follows Opnovix's formula, tuned to the old site above 1440 (see `design-tokens.md` > Root scaling). Below 1440 we keep Toolkit clamps and do not copy the old site's per-breakpoint scaling. Reasons and measurements: "Font scaling vs the old site" below.
- The header has one nav list for desktop and mobile. Each item is a `Header Link` component instance inside the Header component; editors add or remove items there.
- The Header has a Preview / Edit variant (Innocaption mechanic). Edit only changes the Designer, via `.wf-design-mode` CSS in the first Global Styles embed.
- The mobile and tablet menu copies the old site: content-height tile over a 70% overlay, contact rows plus "Our office", old typography and underline hover.
- Every value has one home, and anything Webflow can express lives in Webflow so the Designer matches the live site. The repo only adds state, motion and behavior. Rules in `where-things-live.md`.
- Footer: spacing and type from Figma, behavior from the old site (alt underline links, logo hover, live year). Social links are the old site's real ones (Linkedin, Instagram, X) instead of Figma's placeholder Linkedin / Meta / Insta. The Figma mobile frame's "Contact" column with a phone number is not used; mobile shows the same four columns as desktop.
- Footer 768-991: mobile stacking (mark + legal under the columns) with the four columns side by side; 767 and below switches to the 2 x 2 grid.
- The logo hover is one shared behavior on `[data-hover-logo]` (`Animation.handleLogo()`), used by the header and footer logos.
- JS layout follows Opnovix: `blocks/` for sections (`section.<name>`), `site/` for site-wide behavior (Global, Animation, Header), `helpers/` for plain functions that blocks import. `helpers/` is created with its first function.
- `container/max` is 90rem (was 120rem): with root scaling it stops at 1920px above a 1920 viewport, like the old site's 90em container. V2 uses rem everywhere; the old site used em only because Osmo scaled `body` instead of `html`. If the Toolkit ever rewrites this variable, set it back to 90rem.
- Nav link text stays as Figma/V2 ("Insights", not the old "Latest").
- Nav button text stays 14px (Figma Nav variant), not the old site's 16px (Rich, Dec 4 2026).
- Home has no Kind words section (Home 10 dropped; it lives on Clients as Content Testimonials) (Rich, Dec 4 2026).
- Tablet type size stays as is (Toolkit clamps, no tablet bump) (Rich, Dec 4 2026).
- Anchor links: Lenis `anchors: true` stays on next to `Global.handleAnchorLinks()` (`#` links, offset -100) and `Transitions.scrollToAnchor()` (full same-page URLs, offset -50). Checked live (Dec 4 2026): only one scroll runs, because ours locks Lenis before Lenis's own handler fires. Edge cases left as is: `#` links added after load (Load more cards) would get Lenis's scroll with no offset, and `#0` would log an error.

## Fonts

Uploaded to Baunfire V2 (woff):

| Family | Weight | Style | Used by |
|---|---|---|---|
| Avantt | 600 | normal | H1-H3 |
| Avantt | 800 | normal | Display |
| Graphik | 400 | normal | Body, quotes, links, eyebrow |
| Graphik | 500 | normal | H4 |
| GT Super Text | 400 | italic | Serif H1 |

- Trial: root font scales down below 393 to a 320 floor so fold cover screens (280-344) and small phones fit. Keeps the fluid clamps for 393-1440 and the existing scaling above 1440. Decide after testing on devices whether to keep it.

- Scroll (3a): Lenis matches the old site (lerp 0.165, wheelMultiplier 1.25). With `prefers-reduced-motion: reduce`, wheel smoothing is off (native scroll) and updates live if the setting changes; `window.__reduceMotion` is the shared media query for later reveals. Lenis's own CSS is now in the bundle (it was missing): stops touch scroll under the open menu, keeps `[data-lenis-prevent]` areas contained.

- Barba was moved ahead of 3b so every later block is built on the page lifecycle. Transitions copy the old site exactly; plumbing borrows Voya (Webflow re-init, nav state) and improves on both: per-page `gsap.context` + returned cleanups instead of killing every ScrollTrigger, header outside the container, first-load cover waits for fonts.
- Footer stays outside `main` and outside the Barba container (correct HTML). It does not fade with the page like the old site did; if that becomes a problem, wrap `main` + footer in a `div` container instead of moving the footer back in.
- Scrollbars are hidden site-wide like the old site (`global.css`): page and inner scroll areas still scroll, only the bar is hidden.

- Footer background removed (it was surface/subtle, i.e. sand). Figma's footer is white and the old one was transparent over the page color; it now shows the body color, which is white because the footer is a light section.
- Dark theme values live as a variable remap in Global Styles (one place, used live and in the Designer); the fade lives in `global.css`.

## Open

- Header: verify the Dec 4 2026 mobile header on baunfire.webflow.io at 375, 768 and 991 after push + publish (it replaced the Nov 2026 old-site menu).

## Font scaling vs the old site

The old site uses the Osmo scaling system: `body` font-size = viewport / (design width / 16), clamped per breakpoint band (desktop 992-1920 on a 1440 design, tablet 768-991 on 834, mobile landscape 480-767 on 393, mobile portrait 320-479 on 393). Everything is in em, so all type and spacing scale together inside each band and jump at every band edge.

Measured on baunfire.webflow.io vs V2 tokens (px):

| Width | Old body | V2 body | Old small text (p-xs) | V2 small text | Old hero H1 | V2 H1 |
|---|---|---|---|---|---|---|
| 375 (iPhone SE) | 15.3 | 16 | 11.5 | 12 | 34 | 32 |
| 767 | 31.2 | 16 | 23.4 | 12 | 70 | 41 |
| 768 | 14.7 | 16 | 11.1 | 12 | 71 | 41 |
| 991 | 19.0 | 16 | 14.3 | 12 | 92 | 46 |
| 992 | 11.0 | 16 | 8.3 | 12 | 55 | 46 |
| 1280 | 14.2 | 16 | 10.7 | 12 | 71 | 52 |
| 1440 | 16 | 16 | 12 | 12 | 80 | 56 |

(The old hero H1 is its display style; V2 Display is 36 to 80, equal to the old at 1440.)

Why the old site can look more readable at 991: its tablet band stretches an 834 design to the window, so at 991 everything is about 19% larger (at 767 body text is 31px). The cost: at 992 everything shrinks about 42% in one pixel and small text is under 12px on most laptops (8.3px at 992).

Why V2 keeps its approach (for the client):
1. Text never goes below its designed size; the old site drops small text to 8px on laptops.
2. No jumps at breakpoints; sizes change smoothly from phone to desktop.
3. Matches Figma exactly at 393 and 1440, and above 1440 grows like the old site.
4. Editors set sizes in the Toolkit and see exactly that size, with no hidden scaling.
- Old-site features are a reference, not a spec: keep the look and feel, but rebuild the approach when there's a faster or cleaner way (cursor is the first example). Rich, Nov 2026.
- Hero homepage / Reel (Rich, Nov 2026): videos are direct MP4 links (loop + full reel), not Bunny HLS. Lightbox uses native video controls and a native `dialog`, solid black like Figma (not the old blur + 50% dark). Reel fades up after the text (old group reveal values). Mobile headline and hidden mobile ellipse follow Figma.
- First-load intro lead is 0.15s instead of the old 0.5s (Rich, Nov 2026). Measured: V2 drops the loading cover right at first paint, so the old 0.5s showed the nav over an empty hero for about 0.66s. Page changes use 0.1s: measured, the old site's heading starts moving about 0.12s after the new page starts fading in; ours mounts 0.4s into the transition, so 0.5s made it start 0.52s after the fade-in (Rich noticed the delay going back to Home).
- Headings with italic or lavender parts use the **Title** component: one rich text prop, italic = serif italic, bold = lavender (Rich, Nov 2026). One size only (sans 56 to 28px, serif 56 to 32px), the pattern used across the site; no size variants. The rich text block must be Heading 2. The plain Heading component stays for single-style headings.
- Client logos live in the Client Logos CMS collection (reusable on Clients): Name and Logo only. No invert field (inverting on dark themes is automatic CSS, like the old site), no size (the SVGs are exported at one height, already balanced), no order or show-on-home fields: each component picks its logos with Select items.
- Home logo garden logos are static, no cycling (Figma annotation, Nov 2026). Its Section uses Background cream (the annotation says it triggers the sand gradient).
- Mobile header follows the updated Figma mobile navigation (Rich, Nov 2026): one "Let's talk" button on all sizes (the separate mobile "Contact" pill and its Mobile Button Text prop are gone), full-screen menu, new type and spacing.
- Accordions (Rich, Nov 2026): one reusable Accordion Item component plus `site/accordion.js`, so the FAQ can reuse them. Exactly one row is open at all times (it can't be closed, only replaced), the first starts open; open body is text only (no link), matching the Figma open state.
- Accordion with media: each row has its own image and optional looping video, shown in one frame that crossfades to the open row (Rich, Nov 2026). Mobile keeps the frame above the rows like Figma. Rows use a section-specific Accordion Media Item so the generic Accordion Item stays clean for the FAQ. Desktop copy and order are used on mobile too (the mobile frame said "Website design" and swapped two rows).
- The globe icon is a fixed component (Rich, Nov 2026), reusing the old site's spinning SVG as is; it now pauses off screen and respects reduced motion.
- Carousel cards (Rich, Nov 2026): tabs are built on the live site from each card's Tab text (one place to edit); the Designer shows cards as a 2-column grid with their Tab pill. Card sizes repeat landscape, portrait, wide by position. Tablet uses the carousel, mobile an accordion. No active-tab style and no drag cursor label (not in the design). Draggable and InertiaPlugin are now in the vendor bundle.
- Blog (Rich, Nov 2026): one **Blog** collection with a Category option (News, Insight), not a separate categories collection. Home shows the 3 newest in 3 column cards. Collection Lists are built and bound on the page by Claude, then cut and pasted into the component by Rich (MCP limits).
- Every accordion starts closed on the site and every row can be closed (Rich, Nov 2026, was one row always open). Done in the frontend only; the Designer and the Open prop are left as they are. `single` lists still keep one open at a time. `data-accordion-closable` is gone; leftover attributes do nothing.
- Theme fade stays on the four registered color variables on `body`. Fading `color` / `background-color` per class instead was tried (Nov 2026): same look, but no faster (both drop a 180Hz screen to about 100fps for the 0.7s fade), so it was reverted. The cost is recoloring the whole page every frame, not the method.
- Safari bottom toolbar (Rich, Nov 2026, confirmed on iPhone): Safari 26 fills the area under its bottom toolbar with the page color only when a real full-screen fixed element sits over the page; otherwise the page shows through. The old site had several (`.navigation`, `.transition`, `.animated-grid`). V2 keeps the transition cover in the page after it hides (opacity 0, `visibility` stays visible, `pointer-events: none`, z 200), which gives the same white strip. Don't hide `.g-transition` with `visibility: hidden` or `display: none`, and keep it the topmost fixed layer. An empty `body::after` doesn't work (a pseudo-element isn't counted).
- Footer CTA (Rich, Nov 2026): the heading is a rich text **Title** with a new **Display** variant (still an h2), not separate text props. It fills the screen together with the footer (Figma note), using the footer height measured by JS. Changed (Rich, Nov 2026): fixed Figma spacing instead of filling, so short screens always have enough space above and tall screens don't get too much.
- Gradient banding (Rich, Nov 2026, designer feedback on the dark purple gradient): gradients use `background-image` like the old site (browser dithering) instead of a mask, plus a 1% noise grain over the layers (`gradients.css`). Smoothing the fade didn't measurably help and flattening the layers made it worse.
- Secondary hero follows the old About header build (Rich, Nov 2026): headline is the Title rich text (Display) with a hanging indent so editors aren't locked to a line pattern (Rich changed this from fixed line props), natural wrap on mobile, `100svh` tall on desktop with the marquee pulled up so its photo row fills the bottom 25% of the screen (Figma says about 30%; Rich toned it down), ellipse hidden at 991 and below. Intro hooks shared with the home hero in `helpers/intro.js` (`onIntro`, `introAt`).
- Images marquee (Rich, Nov 2026): old fling drag (option a), always settles moving left (a right fling glides out like the old one, stops, then eases back to moving left; it never flips direction), shapes by position repeating every 5, Figma's small ellipse on photo 1 dropped as a design error.
- Carousel icon cards (Rich, Nov 2026): shapes repeat by position every 3 with minimum heights (cards grow), Number is a text prop, the number keeps the title style on mobile (Figma mobile was a design error), dots are clickable, icons are SVG uploads. The slider logic is shared with Carousel image cards in `helpers/card-slider.js` (image carousel behavior unchanged).
- Header hide on scroll (Rich, Nov 2026): fade the blurred pill itself, not its wrapper, so its backdrop blur fades smoothly like the old site; still one blur layer.
- The old site sets `gsap.defaults({ ease: "osmo", duration })` (osmo = our `signature`). Any old tween that names no ease used it, so V2 now sets the same default in `app/vendor.js`: `gsap.defaults({ ease: 'signature', duration: 0.7 })` (Rich, Nov 2026, after the marquee fling felt off). Audit before adding it: every V2 tween already named its ease and duration (reveal, transitions, reel, hero and footer ellipses, carousels, marquee, logo hover, cursor; parallax is scrubbed with `ease: 'none'`), and Draggable's throw tweens use `inherit: false`, so nothing changed visibly. Ported old code that names no ease or duration now matches the old site automatically.
- Accordion with media (Rich, Nov 2026): one shared image or video for the block, set on the Inner component, instead of one per row. The per-row media, the crossfade block JS/CSS and the Designer-only thumbnail grid were removed.
- Carousel image cards scroll lock on desktop 992+ (Rich, Nov 2026): the cards row sticks (CSS sticky, like the old site, not a ScrollTrigger pin) and vertical scroll moves the cards right to left, starting before the lock and ending after it so the lock isn't felt; tabs hidden. The drag carousel stays in the code for tablet and as the fallback: `MODE = 'drag'` in `blocks/carousel-image-cards.js` reverts it.
- Carousel image cards back to the drag carousel (client rejected the scroll lock, Nov 2026): `MODE = 'drag'`. Scroll lock code, `SCROLL` settings and the `.cc-pin` wrapper are kept so it can be switched back on; `.cc-pin` does nothing in drag mode.
- Footer fades in like the old site (Rich, Nov 2026): `data-reveal-group` on `.g-footer-inner`, so the brand block then the columns rise in (1.5s expo.out, 0.1s apart); the footer background itself doesn't animate. The old site has two footers on the page by mistake, so its reveal looked like two parts.
- Secondary hero line indent is measured, not set per page (Rich, Nov 2026): up to 3.6em, smaller when line 2 needs the room (`helpers/indent.js`). Chosen over right-aligning line 2 (CSS can't align one Shift+Enter line differently, and About / Work in Figma don't end at the right edge) and over per-page variants (one per new page, and Webflow only adds the variant class to elements with variant styles).

- Reveal trigger moved from 75% to 70% of the screen (Rich, Nov 2026), global `TRIGGER.start` in `site/reveal.js`. A per-item trigger was tried and rejected (felt too slow).
- Work page listing (Rich, Nov 2026): a **Listing** variant of Work Listing Inner (no title, no button, no top padding) instead of a new component; the desktop peek into the hero reuses the Images Marquee pull-up.
- Insights page (Rich, Nov 2026): two blocks, Hero Featured Insight (heading + featured post picked by selection) and Grid Insights Listing (all posts + Finsweet load more, Finsweet loaded by the block so Barba visits work). Grid cards reveal per card.
- MCP limits found: it can't insert into component slots or bind CMS fields inside a component definition. Collection Lists are built and bound on the page, then cut and pasted into the component in the Designer.
- Blog post hero (Rich, Nov 2026): one block, Hero Insight Detail, holds the category, title, description and featured image (V1 split it into two sections). Description 0.7 opacity everywhere; image alt is the post title. Motion copied from V1, which needed one new reveal type, `lines-before`.
- Text items with media (Harvey, Nov 2026): placed before the Footer CTA on About; frame 4:5 on desktop (Figma note; the frame drawn is closer to 5:6) and 5:4 below 992, like Accordion with media; 768 to 991 keeps two open columns, the accordion is 767 and below only; motion matches Accordion with media. Rows are a copy of Accordion Item (Text Items With Media Item) so the always-open desktop look lives in Webflow combos. Rows are one 2-column grid filling left to right instead of two column slots (Harvey, Nov 2026); the mobile order follows the grid, which he's fine with.
- Accordion toggles outside `data-accordion-query` get `disabled` and `role="none"` (Harvey, Nov 2026), so wide-screen layouts that show every row open don't leave focusable buttons that do nothing. Affects Carousel image cards too (its headings are hidden at 768 and up, so nothing visible changes).
- Content feature (Harvey, Nov 2026): follows Figma's static alternating rows, not the old Services scroll-locked process section. Asset type (Image, Video, Lottie) is a component variant; the Lottie link is a text prop bound to `data-lottie-src` and only loads on the Lottie variant. Lotties loop while on screen, pause when fully off screen and restart from the first frame when they come back (Harvey, Nov 18 2026; was play once and hold). lottie-web light from jsDelivr on demand instead of in the bundle. Fixed media frame (square desktop, 4:3 below 992) with the asset contained, so nothing jumps while a Lottie loads.
- Content feature points are a slot of Content Feature Point instances (text block, `role="listitem"`, in a `role="list"` slot) instead of a `ul` with four fixed props (Harvey, Nov 2026), so rows can have any number of points.
- Careers content uses the same rich text styling as Insight Article (Harvey, Nov 19 2026), no careers-specific overrides.
- Content testimonials (Harvey, Nov 19 2026): static cards in a slot, not a CMS collection. Built like Carousel icon cards (same card shapes and controls in Figma); the carousel logic is shared through `helpers/card-carousel.js` instead of copied.
- Client listing (Harvey, Nov 19 2026): its own components instead of reusing Content feature (no number, no lead, client names instead of points, image always on the right). Client names are plain text (no links), images keep their own ratio on mobile too, bottom sand fade only, shared Title size. Jump-link pills are plain `#id` links handled by the global anchor scroll, not sticky.
- Content feature light variant (Harvey, Nov 19 2026): the Services version reuses the same components with Theme light instead of a new component; its spacing, full-width media at each image's own ratio and gray row copy live in the "Shared styles" embed in Global Styles, keyed on `[data-theme-section="light"]`, so the dark About version is untouched. Media keeps each image's own ratio at full width (Harvey, Nov 19 2026; was one fixed 3:2 ratio).
- Team carousel (Harvey, Nov 2026): CMS driven (Team Members), every stop centers a card and the first card starts centered, looped (endless, with copies of the cards when there aren't enough to fill the screen; Harvey turned the loop on after first asking for none), one dot per card (Rich, Nov 2026; Harvey had one per screenful, which showed only 2 dots), optional LinkedIn link per person shown as an icon next to the name. Mobile text uses the system sizes instead of Figma's scaled mobile frame.
- Content careers (Harvey, Nov 2026): roles come from a Careers CMS collection (Name, Description, Order; Nov 18, replacing the first static Content Careers Role instances); each role links to its career page (Careers Template) and the Link field was removed, the career page's Apply button will go to a section on that page; the career description follows the careers Figma where it differs from the insight article styles (smaller lists on mobile, more space before headings on mobile), as scoped overrides on `g-rich-text`; the application form is a HubSpot form (keeps the Resume file upload a custom Webflow form would lose), embedded with HubSpot's developer embed so the site CSS styles it to match Figma (Harvey, Nov 19 2026; the standard embed is an iframe the site CSS can't reach); when there are no roles the list hides and nothing replaces it; hover is only the lavender color change.
- Carousel arrows and dots are shared `g-carousel-*` Webflow classes plus `theme/carousel-controls.css` (Harvey, Nov 2026), renamed from Carousel icon cards' `cic-*`, with a dark-section look from the Team carousel Figma.
- Blog post body (Rich, Nov 2026): article styles live in a Webflow **Rich Text Styles** code embed inside the Global Styles component (`.g-rich-text`), not the repo, so the Designer matches. FAQs are written per post in a rich text field (Heading 3 = question) and turned into the accordion by JS, with FAQPage structured data; no FAQ collection. Final Thoughts shows the Figma copy by default, with optional per-post Title, Paragraph, CTA Text and CTA Link fields. Article motion matches V1 (one fade).
- Cursor bubble centered on the pointer with a longer follow lag (1s, was 0.6s) (Rich, Nov 2026, designer request).
- Work detail pages (Rich, Nov 2026): each project is a static page in the `work` folder (`/work/<slug>`, same URLs as V1), copied from a draft "Work Detail Template" page, not a CMS template. Case Studies is storage only (template disabled): it feeds the cards and gets a "Detail Page" Link field the cards link to, and a multi-reference "Services" field to a new Services collection (Name, Order). Each page's Name must match its case study's Name: the Overview's Services list and Work Cards Three Column filter on Current page > Name (Services: Case Studies list, limit 1, Name equals, nested Services list; related cards: Name does not equal, limit 3, Date Published newest first). Motion reference is V1 `/work/sapphire` (`old-site-audit.md` > Work detail page map).
- Work detail blocks (Rich, Nov 2026), all custom and work-only, named by layout: Work Hero Full Bleed (`whfb-`, title, intro, Desktop + optional Mobile image or MP4, V1 parallax and darkening), Work Overview Two Column (`wotc-`, takeaway, Work Overview Stat slot, optional View live site link, CMS Services), Work Stats Bars (`wsb-`, Work Stats Bar slot, flex so 1 to n fill the width, Before / After as 0 to 100 percent of the bar, grown on reveal), Work Full Bleed Media (`wfbm-`, was Work Image Full Bleed, image plus optional MP4, no mobile image), Work Media Parallax (`wmp-`, replaced Work Image Full Bleed Nov 20 2026: two pattern images and three image-or-MP4 media in one scaled composition, hex background prop, desktop parallax), Work Text Half (`wth-`, eyebrow, title, plain text), Work Carousel Centered (`wcc-`, Work Carousel Slide slot, Size variant Large 1065x596 / Small 531x474 at 1440 set on the track grid, endless centered loop like Team carousel, cover crop, shared carousel controls, hex background), Work Media Contained (`wmc-`, Nov 20 2026: one image-or-MP4 at the container width, strictly 16:9, hex background), Work Media Two Column (`wmtc-`, Nov 20 2026: two image-or-MP4 panels 628x720 at 1440 in the container, stacked on mobile, hex background), Work Quote Centered (`wqc-`, Nov 21 2026: one testimonial, props per page, 570px min height on desktop, lavender bottom fade), Work Cards Three Column (`wctc-`, Nov 21 2026: See our work, copy of Work Listing Inner with its own row layout, reuses the `wl-` card classes, Case Studies selected items, 3 per page). Media slots take an image or a direct MP4. Work Text Media Split (`wtms-`) and Work Media Wide Caption (`wmwc-`) were planned in Nov 2026 but never built (Dec 4 2026 audit); Work Media Showcase, Contained and Two Column replaced them. Work Cards Three Column now shows two random featured case studies (see `components.md`).
- Header theme follows the page theme (middle of the screen), except over elements marked `data-theme-surface` (Rich, Nov 2026). First tried following the section under the nav bar, which fixed the dark work hero image but left a white logo on a light page under a short dark section (Services); sections are transparent, so only real full-bleed media decides the nav on its own.
- One shared HubSpot Form component for every HubSpot form (Harvey, Nov 19 2026): embed, required note and our Send button in a Layout Partial, script in `site/hubspot-form.js`, styles in `theme/forms.css` (`g-hs-*` classes). Section components wrap it and pass Region, Portal ID, Form ID and Required Note through their own props. Careers was switched to it with no visual change.
- Form success replaces the page's main content, not a separate page (Harvey, Nov 19 2026): the header and footer stay, the URL stays the same, and sends people home after 5 seconds through the normal transition. Each form can turn it off (Success Screen) to fall back to HubSpot's inline thank you.
- Reveal groups (Rich, Nov 21 2026): never put `data-reveal-group` on a container that has the block's padding; the trigger then fires before the content is on screen. Put it on an unpadded wrapper around the content.

## Page speed (Nov 27 2026)

- Mobile PageSpeed on Home went from 86-87 to 96 (LCP 3.9s to 2.3s). PageSpeed simulates a slow phone: every request that starts before the hero poster paints counts against LCP, so the work was cutting those bytes.
- Fonts: the five custom fonts are WOFF2 now (324 KB to 234 KB), converted from the foundry files Rich supplied (Downloads/Baunfire website fonts, WOFF2 copies in its `woff2` folder) and swapped with the Webflow fonts API (same font records, new files).
- Soundhound and Karat work thumbnails: CMS PNGs (Soundhound 1.2 MB original) replaced with WebP (Soundhound 1440 wide, 63 KB; Karat 41 KB). CMS images added through the API get no responsive variants, so size the file for its largest use before uploading.
- Font preloads were tried and removed: they compete with the hero image on a slow connection.
- Reel loop: Loop Video Mobile (720p) under 768px; reel starts at 0.01 opacity; lazy images use `sizes="auto"` (see components.md, Reel and Global).
- Webflow loads Cloudflare Turnstile (form bot protection) on every page; left on.
