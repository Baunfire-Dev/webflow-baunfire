# Rebuild plan

## Goal

Rebuild baunfire.com on the Baunfire V2 Webflow site using our approach: structure in Webflow components with props, behavior and extra CSS in this repo as blocks. Reuse layout ideas from the previous build, but make everything easy for editors to update. The site is heavily animated.

## Sources

| Source | Reference |
|---|---|
| New Webflow site | Baunfire V2, site `6aea3daf73f5ac165fba3052`, staging https://baunfire.webflow.io (was baunfirev2.webflow.io), production https://baunfire.com (live since Dec 1 2026) |
| V2 Design Styles page | `6aea4635e9b489aff56f7a06` |
| V2 Home page | `6aea3db173f5ac165fba3069` |
| Previous Webflow site (reference only) | Baunfire, site `69a5854a350b449976bf97ac`, no longer at baunfire.webflow.io (the V2 site took that subdomain at launch) |
| Figma Home page | `2928:83847` (desktop). Sections: Home header `3582:74557` / mobile `3582:74621`, Home logo garden `3582:75216` / mobile `3582:75496` |
| Figma | file `NztXxlg0nfuJ3PM5Y8OE0F` (Baunfire - Development) |
| Figma style guide page | `5001:66565` (Color `5001:66825`, Typography `5001:66793`, Space & Radius `5001:66705`, Grid `5001:66764`, Gradients `5001:66668`, UI `5001:66671`) |

Figma section components live in the "Components" frames on the style guide page. Each section has a `Desktop=True` and `Desktop=False` variant.

## Steps

| # | Step | Status |
|---|---|---|
| 1 | Design tokens: map Figma onto the V2 toolkit variables, upload fonts | Done |
| 2 | Base classes: g-h*, g-p-*, g-eyebrow, g-btn, g-container, g-section on new tokens | Done |
| 3 | Global shell, in this order: 3c header + mobile menu, 3a scroll foundations, 3b section themes, 3d footer, 3e gradients, 3f cursor, 3g Barba page transitions, 3h reveal + parallax | Done. 3a, 3b, 3c (desktop), 3d and 3g verified live. 3e gradients, 3f cursor and 3h reveals + parallax confirmed live by Rich (Dec 4 2026). Still to check live: the Dec 4 2026 mobile header (375 / 768 / 991), after Rich's next header updates. |
| 4 | Old-site code audit: catalogue every animation in its style.css / index.js | Done: `old-site-audit.md` > Feature catalogue and Home page map |
| 5 | Home page sections one at a time: Figma section, Webflow Section component, block JS/CSS | 1 Hero homepage (+ Reel), 2 Home logo garden, 3 Work listing 5 Accordion with media, 6 Icon text centered, 7 Carousel image cards, 8 3 column cards, 9 FAQ accordion and 11 Footer CTA built, verify after push + publish. Kind words (10) dropped from Home (Rich, Dec 4 2026). Inner pages started early, see Current state |
| 6 | Inner pages and CMS templates | Done (Dec 4 2026 audit): About, Services, Clients, Work + 39 case studies, Insights, Let's Talk, Privacy Policy, Terms of Use, 404; Blogs and Careers templates published, the other CMS templates (Client Types, Services, Team, Blog Categories, FAQs, Case Studies, Logos) are storage only and set not to publish |

## Home page section order (from Figma)

1. Home header (built as `hero-homepage`)
2. Home logo garden
3. Recent work (work listing)
4. Reel lightbox
5. Partner your way
6. Success
7. Partnering with forward thinking clients
8. The horizon leans forward (insights 3 up)
9. FAQs (moved off Home; FAQ Accordion is on About)
10. Kind words from kind clients (dropped from Home; on Clients as Content Testimonials)
11. Large CTA
12. Footer

## Current state (handoff)

Last updated Dec 4, 2026. Pick up here.

Production has been live on https://baunfire.com since Dec 1 2026; staging is https://baunfire.webflow.io. Build and fix on staging, publish production only when Rich says.

### Since launch (Dec 1 to 4, 2026)

Details are in `components.md` under each section.

- Mobile header redesigned to Figma "M-Global navigation" (Dec 4): full-screen tile with a 30% page dim instead of the overlay, Avantt links 32 to 56px, current page in black with the lavender dot, one "Global by design, based in the ♥ of Silicon Valley" line at the bottom (contact, office, Careers / Privacy / Cookie links removed). New scroll behavior at 991 and below: logo and buttons hide together, only the buttons come back mid-page, the logo returns within 150px of the top (`LOGO_RETURN`, `data-scrolling-away`). Edit mode shows the full menu at 991 and below. `components.md` > Header.
- Career detail pages skip Barba and load fully (`FULL_LOAD` in `site/transitions.js`), so Webflow's Turnstile check works on their forms (Dec 3). Add any other page with a native Webflow form to `FULL_LOAD`.
- Work listing: repeating card pattern (two cards, then a full-width 16:9), each card has 5:4 and 16:9 thumbnails, Globe in the Featured head (Dec 1 to 2).
- Work Cards Three Column: now two random Is Featured case studies per load, two columns (Dec 3).
- Work pages: new spacer **4xl → xl**, hidden Work Quote Centered sections removed (Dec 1); Work Media Two Column border switches (Dec 3); Work Overview Two Column bottom line only above Work Stats Bars (Dec 4, confirmed by Rich).
- Links: Hero Contact Form paragraph is rich text with animated lavender links; `.g-rich-text` links sweep on hover (`g-link-swipe`); Designer shows static underlines (Dec 2).
- Footer emails are plain `mailto:` links again, copy-to-clipboard removed from the instances (Dec 2).
- FAQ accordion follows light and white themes (Dec 3). Content Careers role hover no longer trails the theme fade (Dec 3).
- Consent (Finsweet Consent Pro): opt-in and opt-out banners on shared classes (Dec 1), floating cookie button is a circle 1.25x the header button height, bottom left (Dec 4).
- Repo: `_headers` caches bundles for 5 minutes (Harvey, Nov 30). The launch 301 redirects list was committed as `Claude outputs/baunfire-301-redirects.csv` (commit 8e844db); Rich removed it on Dec 4; it's still in git history.

- Mobile spacing, Jeff's review (Dec 9 2026): Home blocks on "4xl → 2xl"; inner pages 96 on phones (inner padding on the `space/4xl-2xl` variable, Services spacers, Let's Talk Locations bottom); Secondary Hero title 96 below the nav and 24 to the text; Insight and Careers detail heroes 48 below the nav; Footer CTA top 96; 3 Column Cards text full width on phones. Details in `components.md` and `design-tokens.md`.

### Live checks still owed (baunfire.webflow.io, after push + publish)

- Mobile header at 375, 768 and 991: open and close, scroll hide and return, dark pages, current dot. Parked until Rich's next header updates are in.

### Built in November

History. Every "Waiting on" to-do below (and in the Home notes after it) was checked on the live site in the Dec 4 2026 audit and is done: section order, title formatting, images, CMS lists, real client names and testimonials, form IDs. The Careers form email settings and real test submits on Careers and Let's Talk are done too (Rich, Dec 4 2026). FAQs moved off Home on purpose (Rich).



Built (details in `components.md`):
- Section component now has Top / Bottom spacer props (group Spacings, Spacer variants None to 4xl, Base 7.5rem). Hero homepage: set its Bottom to None if not done yet (no bottom spacing in Figma).
- Global shell: header (desktop + Nov 2026 mobile menu), footer, Lenis, section themes with a per-page start theme (Header Theme prop), Barba transitions, background gradients, cursor (text only), reveals, parallax.
- About 1, Secondary hero: component Secondary Hero Inner in a Section (Class `secondary-hero`, light, lavender, Top and Bottom None), block `secondary-hero.js`; built like the old About header (100svh, indented line 2, ellipse).
- About 2, Images marquee: Images Marquee Inner + Images Marquee Item in a Section (No container, Class `images-marquee`, light, lavender, Top and Bottom None), block `images-marquee.js` + `images-marquee.css`. Placeholder photos for now; the Figma photos need uploading.
- About, Carousel icon cards: Carousel Icon Cards Inner + Carousel Icon Card in a Section (Class `carousel-icon-cards`, light, lavender, Top and Bottom None), block `carousel-icon-cards.js` + `.css` on the shared `helpers/card-slider.js`. Icons need uploading (Rich).
- Home 1, Hero homepage: Webflow component Hero Homepage Inner in a Section (Class `hero-homepage`, Theme light, Background lavender), block `hero-homepage.js`, reusable Reel (`helpers/reel.js`, `css/theme/reel.css`). Rich set `ELLIPSE.start` to -6.
- The sand behind the nav and at the top of the hero is the top gradient (`.g-gradient.is-top`): solid sand behind the nav, fading to clear like Figma; shows on light pages until the first 50px of scroll (`gradients.css`).

- Careers form on native Webflow forms (Nov 24, 2026): Careers Form Inner uses a Webflow form (Careers Form; name, email, portfolio, LinkedIn, message, hidden Position from the role) with floating labels, shared `g-form` / `g-field` classes, `site/webflow-form.js` (validation, our button, success screen) and the new shared Form Success component (moved out of HubSpot Form). Resume upload dropped. Waiting on Harvey: form notification settings (To, Subject, Reply to), Careers success copy, publish and test a real submit.
- Terms of Use (page `6b074c9328c22ba1757b2e7c`, `/terms-of-use`): same build as Privacy Policy, Text Hero Inner (Title "Terms of Use", no description) + Text Content Inner (the full legal text, last updated Nov 13 2026) + Footer CTA. Webflow only, no repo code.
- Privacy Policy, Text content (Nov 25, 2026): new Text Content Inner in a Section (Class `text-content`, light, transparent, Top and Bottom None, named "Text Content"): Careers Content layout with its own classes and plain `g-rich-text`, Figma placeholder copy, Webflow only. Waiting on Harvey: drag it between Text Hero and Footer CTA, turn the 3 "Bullet list" lines into a bulleted list and link "Design and development" in the first paragraph (the MCP can't make rich text lists or inline links), then the real policy text.
- Privacy Policy, Text hero (Nov 25, 2026): new Text Hero Inner in a Section (Class `text-hero`, light, cream-reversed, Top and Bottom None, named "Text Hero"): the Careers Hero without eyebrow and button, H1 + 20px intro, Webflow only (no repo code). Waiting on Harvey: drag it above the Footer CTA (it landed last), publish and check at 1440 and 375.
- 404 page, Not found (Nov 23, 2026): Not Found Inner in a Section (Class `not-found`, light, lavender, Top and Bottom None) with `blocks/not-found.js` (ellipse draw, Back button). Header and footer kept.
- Form success screen (Nov 19, 2026): thank you that replaces the page's main content (header and footer stay) after a HubSpot submit with a 5 second timer back to the homepage, built into the shared HubSpot Form (props in the Success group), `helpers/form-success.js`. On for Careers and Let's Talk. Waiting on Harvey: Careers' own success copy, test a real submit after publishing, social links later (Figma note).
- Let's Talk, Hero Contact Form (was Lets Talk form; renamed Nov 2026) (Nov 19, 2026): Hero Contact Form Inner in a Section (Class `hero-contact-form`, light, cream-reversed, Top and Bottom None), header (Title Display, text, Lavender email button) and the shared HubSpot Form (same temporary form as Careers). Waiting on Harvey: set the Title block to Heading 1, swap in the Let's Talk form IDs (with the What can we help with, Estimated budget and Ideal timeline dropdowns), check the dropdown styling on the real form.
- Let's Talk, Locations (Nov 24, 2026): Locations Inner + 6 Location Items (Silicon Valley, US, Mexico, UK, Taiwan, Philippines) in a Section (Class `locations`, light, transparent, Top and Bottom 3xl to xl), live local clocks, drag row 768+, list with one photo on phones. Waiting on Rich: upload the 6 photos (item Image props + Mobile Image), italicize "built for big work." in the Title, drag the section under the hero if needed.
- Shared HubSpot Form (Nov 19, 2026): component HubSpot Form (embed, note, our button) with `site/hubspot-form.js` and `theme/forms.css`, used by Careers and Let's Talk; replaces `blocks/careers-form.js` / `.css` and the `crf-form`, `crf-embed`, `crf-note`, `crf-actions` classes.
- Careers Template, Careers form (Nov 18, 2026): Careers Form Inner in a Section (Class `careers-form`, ID `apply`, light, transparent, Top and Bottom None) after Careers Content, HubSpot developer embed (plain HTML; now the shared HubSpot Form, Nov 19); Careers Hero Apply button now links to `#apply`. Waiting on Harvey: italicize "starts here" in the Title, swap in the real careers form IDs, set the careers form's fields to placeholder-only labels in HubSpot, confirm the plan includes the developer embed.
- Careers Template, Careers content (Nov 18, 2026): Careers Content Inner in a Section (Class `careers-content`, light, transparent, Top and Bottom None) after Careers Hero, Content bound to the new Careers **Content** rich text field (Figma sample text on all 5 roles); plain `g-rich-text` like Insight Article (careers overrides embed removed Nov 19). No repo changes.
- Careers Template, Careers hero (Nov 18, 2026): Careers Hero Inner in a Section (Class `careers-hero`, light, cream-reversed, Top and Bottom None), Title and Description bound to Careers Name and Description, no block JS or CSS. Careers collection: Description field added, Link field removed; the About roles now link to their career page. Waiting on Harvey: connect the Apply button to its page section once that section exists.
- About, Content careers roles from CMS (Nov 18, 2026): new **Careers** collection (Name, Link, Order, 5 roles seeded) and a Careers List on the About page; the Roles slot is gone from Content Careers Inner. Waiting on Harvey in the Designer: move the "Careers List" from the About page body into Content Careers Inner as the last child of `.ccr-content`, add role links in the CMS.
- Clients, Content testimonials (Nov 19, 2026): Content Testimonials Inner + Card in a Section (Class `content-testimonials`, light, lavender, Top and Bottom None, named "Content Testimonials"), `blocks/content-testimonials.js` + `.css`; the About carousel's arrow and dot logic moved into `helpers/card-carousel.js`, shared by both (no behavior change). Card shapes in Shared styles, Designer grid in Designer styles. Four Figma placeholder testimonials. Waiting on Harvey: drag it after Client Listing (it landed at the end), italicize "from" and break the Title after "words", real quotes and photos (Figma photos uploaded: `testimonial-*.png`, 2x).
- Clients, Client listing (Nov 19, 2026): Client Listing Inner + Link + Item + Client components in a Section (Class `client-listing`, light, cream, Top and Bottom None, named "Client Listing"), Webflow styles only, `.cli-list` / `.cli-item` added to `SOLO` / `TOGETHER` in `site/reveal.js`. All 7 pills, rows and Figma copy filled; client names are the Figma placeholders. Waiting on Harvey: drag it after Home Logo Garden (it landed at the end, after Footer CTA), italicize "every stage" in the Title, row images (Figma exports ready, needs the Designer app open), real client names.
- Services, Content feature light (Nov 19, 2026): the Content Feature components reused in a light Section (Class `content-feature`, light, cream, Top and Bottom None, named "Content Feature (Services)"), light overrides at the end of the "Shared styles" embed in Global Styles, no repo code. Waiting on Harvey in the Designer: drag it after the Secondary Hero (it landed last), italicize "ends with results" in the Title. Images are set (Figma exports).
- About, Content careers (Nov 17, 2026): Content Careers Inner + Content Careers Role in a Section (Class `content-careers`, light, lavender, Top and Bottom None), `blocks/content-careers.js` (ellipse draw) + `.css` (role hover). Five static roles linking to `#`; the list hides when empty. Waiting on Harvey in the Designer: drag the section above Footer CTA (it landed last), upload the image and set Image + Image Alt.
- About, Team carousel (Nov 17, 2026): Team Carousel Inner in a Section (Class `team-carousel`, dark, lavender, Top and Bottom None) with the new **Team Members** CMS collection, `blocks/team-carousel.js` + `.css` on the new looping `helpers/loop-slider.js`; Designer grid in the "Designer styles" embed in Global Styles. Carousel arrows and dots are now shared `g-carousel-*` classes (`theme/carousel-controls.css`), renamed from `cic-*`. Waiting on Harvey in the Designer: move the "Team Members List" from the About page body into Team Carousel Inner > `.tc-viewport`, drag the section after Text Items With Media, format the Title, add photos (and LinkedIn links) in the CMS.
- About, Content feature (Nov 16, 2026): Content Feature Inner + Content Feature Item rows (asset type is the row variant: Image, Video, Lottie) in a Section (Class `content-feature`, dark, lavender, Top and Bottom None), `blocks/content-feature.js` (Lottie loader and in-view play/reset), rows added to `SOLO` / `TOGETHER` in `site/reveal.js`. Placed at the end of About; Harvey positions it. Rows are on Image with no asset until the Lottie files exist.
- About, Text items with media (Nov 13, 2026): Text Items With Media Inner + Text Items With Media Item rows in a Section (Class `text-items-with-media`, light, cream, Top and Bottom None), `blocks/text-items-with-media.css`, no block JS. Rows are one 2-column grid in a single Items slot. Shared `site/accordion.js` now disables the toggles outside `data-accordion-query`. Waiting on Harvey in the Designer: drag the section above Footer CTA on About (it landed last), format the Title (Heading 2, line break after "brands", "every" italic), upload the image (4:5, Figma's composite photo) and set Image + Image Alt.
- Blog post page, Hero Insight Detail (Nov 2026): Hero Insight Detail Inner in a Section (Class `hero-insight-detail`, light, cream-reversed, Top and Bottom None) on the Blogs Template, props bound to Blogs fields; new reveal type `lines-before` in `site/reveal.js`. Rest of the post page (article, related articles) still to build.

- Blog post page body (Nov 2026): Insight Article (article rich text + per-post FAQs, `blocks/insight-article.js`) and Insight Final Thoughts (defaults with CMS overrides) on the Blogs Template, styles in the Rich Text Styles embed inside Global Styles. New Blogs fields: FAQs, Final Thoughts Title / Paragraph / CTA Text / CTA Link. Waiting on Rich in the Designer: drag both sections between Hero Insight Detail and Related articles (they landed at the end), real Final Thoughts copy.

- Work detail pages: done (Rich confirmed Dec 4 2026). 39 static pages in the work folder, Case Studies is storage (see `decisions.md`). Section types in use: Work Hero Full Bleed, Work Overview Two Column (+ Work Overview Stat), Work Full Bleed Media, Work Media Parallax, Work Media Showcase, Work Media Contained, Work Media Two Column, Work Carousel Centered (+ Work Carousel Slide), Work Text Half, Work Cards Three Column. Work Quote Centered (removed Dec 1 2026) and Work Stats Bars (removed Dec 4 2026) are built but on no page. Work Text Media Split and Work Media Wide Caption from the Nov plan were never built; the later media sections cover them.

- Client Logos CMS has the 12 logos from Figma (Ambi Robotics, Camunda, Google, Human, Lumana, Matson, Netgear, Omron, Rent, SoundHound AI, SymphonyAI, Uber), set to publish with the site.
- Home 2, logo garden: built (see `components.md` > Home logo garden), with the new **Title** component (rich text heading) and the **Client Logos** CMS collection.

Waiting on Rich:
- Logo garden, in the Designer (the MCP can't change a collection list inside a component definition): set the list in Home Logo Garden Inner to Select items and expose that as a component prop, then pick the 12 logos on Home in order; bind the image to Logo and its alt text to Name.
- Logo garden Title on Home: set the block to Heading 2, bold the dash, italicize "shaping what's next".
- Push + publish, then live checks on baunfirev2.webflow.io: gradients (including the hero sand fade), cursor, mobile header at 375 and 768, hero intro and reel, logo garden.

- Home 3, Work listing: built (see `components.md` > Work listing, Hover video), with the Work CMS collection and 5 placeholder items.
- Work listing, in the Designer: bind the card link to the item page, the image to Thumbnail (alt from the field), the name, Short Description, and the video's `data-hover-video` attribute to Hover Video (optionally hide the video when it is empty); set Sort to Date Published, newest first (Limit 5 is set).

- Home 5, Accordion with media ("Partner with us your way"): built (see `components.md` > Accordion, Accordion with media), with the reusable **Accordion Item** component and `site/accordion.js`.
- Accordion with media, in the Designer: add attribute `data-reveal-group` (no value) to `.awm-content` in Accordion With Media Inner (the MCP couldn't write it); Title on Home as Heading 2 with "your" italic and a line break after "us"; upload one 4:5 image per row and set Image + Image Alt (and Video if any) on each Accordion Media Item.

- Home 6, Icon text centered ("Success is measured by..."): built (see `components.md` > Globe, Icon text centered).
- Icon text centered, in the Designer: Title on Home as Heading 2, line break (shift + enter) after "by", "and" italic.
- Footer: link columns now shrink to their content between 992 and about 1080px instead of overflowing (`g-footer-cols` max 46rem, `minmax(min-content, 11.9375rem)` columns, 2.5rem gap in `g-footer-inner`).

Footer CTA (Home 11) built: in the Designer, format its Title (Heading 2, bold the dash, line break after "move"). Kind words (Home 10) dropped. Next: inner pages. FAQ list needs moving into FAQ Accordion Inner (Rich). 3 column cards needs the Blog Collection List built and bound (Rich). Carousel image cards needs its 7 images uploaded, the Title formatted and the bold lead words set (Designer).

## Working notes for Claude

- Repo on the developer's machine: `C:\Users\shini\Documents\Baunfire\webflow-baunfire` (Rich) or Desktop > Projects > webflow-baunfire (Harvey: `C:\Users\jimen\Desktop\Projects\webflow-baunfire` on Windows, `/Users/harvey/Desktop/Projects/webflow-baunfire` on Mac); Cowork mounts either at `$HOME/mnt/webflow-baunfire`. The Windows checkout has CRLF line endings, so the VM's git lists every file as modified (`git diff --ignore-cr-at-eol` is empty); keep CRLF when editing from the VM (Python `newline=''`). Edit there with the device shell, don't stage files.
- Old site in the browser pane: tab `seed` on https://baunfire.webflow.io. If it asks for the password, ask Rich to type it.
- Testing: probe the live sites with scripts in the browser pane. For motion and edge cases without publishing, use a Playwright page in the cloud workspace that loads the staged bundles (Chromium there needs webm test videos, not MP4).
- Webflow MCP: grouped variant props change the rendered attribute (`data-wf--<component>--<group>-<prop>`); `grid-row-gap`, not `row-gap`, with a variable value; the Designer bridge app is usually not running, so element snapshots are not available.
- CSS build: `npx tailwindcss -i assets/css/theme/tailwind.css -o assets/css/bundles/styles.css --postcss --minify`.
- Mac clone (Harvey) has no node_modules: copy the repo without `.git` to `$HOME/wb` in the device shell, `npm ci` there, `npm run build`, then copy `assets/css/bundles/styles.css` and `assets/js/bundles/custom.min.js` (and `core.min.js` if it changed) back. Keeps Linux binaries out of the Mac folder. A build of unchanged source there matches the committed bundles byte for byte.
- Blank components from `create_blank_component` come with an unstyled root block: put the inner class on that root (`set_style`) and build inside it, don't nest another wrapper.
- JS build from the Linux VM needs the Linux esbuild binary (node_modules were installed on Windows): `ESBUILD_BINARY_PATH=$HOME/esb/node_modules/@esbuild/linux-x64/bin/esbuild node build/compile-scripts.js` (install `@esbuild/linux-x64` into `$HOME/esb` first if missing).
- Webflow MCP limits found so far: custom `clamp()`/`calc()` variable values fail (use the Baunfire Toolkit app), but `clamp()` works as a style property value; a `background-image` gradient containing `var()` gets collapsed into one variable binding, so write gradient colors as hex/rgba; tag selectors are not reachable; variant props can't be renamed; `transform_element_to_component` only works on page-level elements (build on a page, transform, insert instances, delete the page copy); "id" is a reserved attribute name; text set at build time inside new link blocks often doesn't stick, bind it to a prop instead.
- Measuring live sites: prefer scripts over screenshots. The Chrome window may refuse to resize; load the page in a same-origin iframe of the target width (`document.documentElement.innerHTML = '<iframe src="/" style="width:991px;height:1200px">'`) and read computed styles from `iframe.contentDocument`. The old site needs the password session first.
- Other reference sites in the workspace: Opnovix `6ab413abaaaf04318cad7f8b` (root scaling source), Innocaption `6abc1b12e6c5aa93453fc1d3` (Header Mode variant source; its Edit CSS is in its Global Styles second embed).
