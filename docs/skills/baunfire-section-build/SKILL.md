---
name: baunfire-section-build
description: Build a Baunfire V2 Webflow section from Figma, using the old site as the motion reference. Plan first, then Webflow component, repo JS/CSS, build, verify, docs, release notes.
---

# Baunfire section build

Use this when someone asks for a new section on the Baunfire V2 site, usually with a Figma link.

Writing rules: short and plain, no em dashes, rem for every size, end every delivery with release notes.

## Sources

- New site (what we build): https://baunfirev2.webflow.io, Webflow site `6aea3daf73f5ac165fba3052`, Home page `6aea3db173f5ac165fba3069`.
- Old site (motion and behavior reference): https://baunfire.webflow.io. Password protected; the developer types the password in the browser, Claude never does. Its code is in the repo at `docs/old-site/index.js` and `style.css`.
- Figma (layout and spacing): file `NztXxlg0nfuJ3PM5Y8OE0F`, Home page `2928:83847`. Each section has a desktop and a mobile frame. Read the annotations beside frames; they override the old site.
- Repo: `webflow-baunfire` (Baunfire-Dev on GitHub). Read `CLAUDE.md` and `docs/README.md` first, then `docs/rebuild-plan.md` > Current state. Everything else (IDs, tokens, components, decisions) is in `docs/`.

## Principles

- The old site is a reference, not a spec. Keep its motion (eases, durations, staggers) unless told otherwise, and improve the rest: performance, SEO, semantic HTML, accessibility.
- Anything Webflow can express lives in Webflow, so the Designer matches the live site. The repo only adds state, motion and behavior (`docs/where-things-live.md`).
- Ask before changing how an existing feature works.
- Never commit, push or publish. The developer pushes, then publishes Webflow.

## Known IDs (rediscover with get_all_components if one stops resolving, and update this file)

- Section component `6ed91af1-f9bc-0ba5-01f1-0634aa207407`, slot "Inner" (`570c37e9-d9ec-d0a1-95d7-88b8ecc8f94c`). Props: Class `c4b650cc-d747-c401-114a-6cdaadccf1b1`, Theme `04feeb9e-60a6-5de7-5306-3d81ebc7bed0` (light / dark), Background `8b5a8cd6-4aa6-2aaa-f413-b2a2dc2f7225` (transparent, lavender, skyblue, limegreen, cream, cream-reversed), Top `f11441af-9b3d-f94e-6d8d-676e7d45b692`, Bottom `0a2ccda3-8c86-15ad-7e7f-85ea47145fcc`, ID, Visibility. Variant "No container" `e43daeb5-39bd-14d2-952b-a6e86ab55278`.
- Spacer component `111cbf6b-f1be-d090-4287-41474db14690` (Top / Bottom values): Base (7.5rem), None `57a70da6-ca7f-5c1b-1946-f4d86b5e5b3c`, 3xs `d6cf3147-cafd-f61e-989a-6089123a8962`, 2xs `3913ef4c-a45b-4bca-7f8f-585f09e95d7f`, xs `8c10f6bc-f252-366d-30c4-53c5d186a14b`, sm `3442c93e-c13d-7ae5-aed9-4eb94d9dd566`, md `1f4786a9-1a4c-1ac9-b642-320ccc8df815`, lg `4cc40014-65e3-88e2-bfc7-395edb26f1c6`, xl `89105ae6-efe5-401d-2aef-8bd7f999accb`, 2xl `89a62310-90dc-7624-024a-d0c46aac1186`, 4xl `e171ea88-1e60-77e6-9cc3-28202c53e650`.
- Title `898bcbcb-c84c-8f6e-630e-1b200698b704` (the repeated section heading, one style: 56 to 28px sans, 56 to 32px serif italic, bold = lavender; editors must set the rich text block to Heading 2), Heading `d5b18f68-3b85-6e68-8ae9-33c84fb3c5ac` (single-style; Variant, Text, Tag), Button `2fe98012-67fe-ba40-250e-8030e300c402` (Black, White, Nav), Eyebrow `1a11ec37-c844-7831-de53-a6f00816d2f8`, Reel `fd95435b-c6e0-8819-d2f3-9945b55b0041`.
- Tokens and type sizes: `docs/design-tokens.md`. Global text classes `g-display`, `g-h1` to `g-h4`, `g-p-base`, `g-p-sm`, `g-p-xs`, `g-eyebrow` set font only. Pick by Figma size, not by tag (a 56px h2 gets `g-h1`).
- Accordion Item `e2a7b992-6dcb-72ab-9566-5845de7d0f4b` (Title, Body, Open), used inside any `[data-accordion]` element (`single` = one open at a time). Accordion Media Item `d69470d0-4ff4-b400-814b-e84bd05b4016` (Title, Body, Open) for Accordion With Media, which has one shared media (Image, Image Alt, Video props on the section).
- Globe `4329dbdc-0574-aea0-8472-ccd7cfdebbce` (fixed spinning icon, `data-globe`).
- Carousel Card `6ed69356-00aa-a3f0-39f7-aaa47128628b`, Carousel Image Cards Inner `e43a1de3-0a1f-560d-dba8-679db9520e57`, Three Column Cards Inner `1475d77d-07c5-7ae0-7784-15604e99ab25`. Blog collection `6aef9c724e31fc0f9c69dab7`. Blogs Template page `6aef9c724e31fc0f9c69dabd`: Hero Insight Detail Inner `8822356e-cdfa-ecf2-62ff-b2fedb015f92`, Insight Article Inner `45c56110-3a79-de64-7daf-9474c95e166a`, Insight Final Thoughts Inner `51ce5cb7-bde2-839e-aa93-367d3f59fad6`. Rich Text Styles embed `c13da5c5-973e-7fa3-17dc-0431f77bb5ce` (inside Global Styles `801be0e3-8006-2643-8506-bcdc5de79a9e`; `.g-rich-text` styles, edit the embed). FAQ Accordion Inner `0c20d0f5-b81f-a55c-b0dd-004108c81109`, FAQs collection `6aefa3d062e0b52a66637714`. Footer CTA Inner `b897f362-152c-00b2-dbf9-fd7d82ef3ffe`. About page `6aed1887d9eb382f4e69a840`: Secondary Hero Inner `1f887704-4af6-98f1-73f4-7f75eea8a976`, Images Marquee Inner `e9fcdfa5-6412-cafb-981b-9c97a097a5d5`, Images Marquee Item `41723609-bef4-5a77-de79-0b5aab066335`, Carousel Icon Cards Inner `d5b4efaa-806d-db0b-2f0b-55938701da02`, Carousel Icon Card `1f2f5ebb-b7b9-2747-fa15-ad110b86cdcf`, Text Items With Media Inner `1807724b-83aa-df83-5926-43c41dba27da`, Text Items With Media Item `9fc0e609-90ec-5671-e580-60e658519e3d`, Content Feature Inner `b925458e-6043-881d-bb1a-4f09b19cafdf`, Content Feature Point `aa64e721-b176-589c-27e6-df468765ddb1`, Team Carousel Inner `9bdc0dd9-79f5-97ad-386d-ba4ca29b30fc`, Team Members collection `6afc4e6d312a56da2e95ce4a`, Content Careers Inner `3cbf4688-1c9a-f41f-1e0e-b237e295b92c`, Content Careers Role `721ca3e0-33f6-db26-8f25-481b9acbcdf5`, Careers collection `6afe02600f45b7beeab81def`, Careers Template `6afe02610f45b7beeab81e29`, Careers Hero Inner `50cb44d7-c428-b840-a220-3446ac596ae0`, Careers Content Inner `a20e4938-58e8-fad8-3e34-d97d8d6cc33f` (Global Styles embed "Careers rich text" `3281a145-4819-9c7a-077d-93dda4b41d1c`). A Rich Text element binds to a rich text prop with set_settings key `richText`. Careers Form Inner `a7be465a-7356-f779-9133-74cd79f224f1` (HubSpot developer embed: `div.hs-form-html` with data-region/portal-id/form-id bound to props, `blocks/careers-form.js` loads `forms/embed/developer/{portalId}.js` and builds our button). The standard new-editor embed renders in an iframe (unstylable); the developer embed renders plain HTML styled with `--hsf-*` variables and `hsfc-*` classes. Test in the browser pane; the shells can't reach hsforms. Before building, re-sync `$HOME/wb` from the repo and check a HEAD build matches the committed bundles: Harvey commits between sessions. Button variants: Black (base), White `40383c97-fc05-b094-76b5-ecbcdc642520`, Nav `90e56e4c-2568-47b3-3a95-2572a1efbc4e`, Lavender `42cb6872-5616-d177-c41a-040a4f77878c` (set the Button instance's Variant prop to the id). A Collection List item link to its own page (Collection page > Current item) has to be set in the Designer: the MCP only offers a static page link, and no CMS bindings inside components. A link-rooted component: build the link on the page, `transform_element_to_component` (replace false), delete the page copy, bind `text` and `link` on the root. Shared carousel arrows and dots: classes `g-carousel-*` + `theme/carousel-controls.css`; Looping centered carousel: `helpers/loop-slider.js` (`createLoopSlider({ viewport, track, cards, jump, onChange })`, returns goTo/next/prev/step/destroy). Designer-only layouts can go in a separate small embed in Global Styles ("Designer layouts") instead of rewriting embed 2 through the MCP. Content Feature Item `29bba839-766a-28ba-cd60-f3e981078e36` (variants Image base, Video `a2482780-b9f5-9330-79ad-d28f837c0084`, Lottie `710778f6-4967-7e01-cc3c-afce46807030`). Card sliders: `helpers/card-slider.js`. Hero intro hooks: `helpers/intro.js` (`onIntro`, `introAt`). Title variants: H2 (base) and Display `9c319115-84ab-55ef-c731-74971c6f44cf` (set the Title instance's Variant prop to that id).
- Collection List source via set_settings key `source`, static_json `{"collectionId":"..."}` (a bare string is refused), then `sort`. CMS image binding key on an Image is `assetId`, link binding key is `link`.
- Collection Lists: inside a component definition the MCP can set the source but not sort or bind fields ("not inside a CMS context"). Build the list on the page instead (data_element_builder type CMSCollection on the Body, set source/limit/sort with static_json, sort = [{fieldSlug, direction: "descending"}], bind with source_type cms), then the developer cuts and pastes it into the component (MCP can't move page elements into a component).
- Fill a component instance's slot (including a placed Section) with data_component_builder > insert_in_slot (slot_name, nested children by component name); insert_component_instance can't target slots.
- Breakpoints: main 992+, medium 991 and below, small 767 and below, tiny 479 and below.
- Build components inside a blank component (create_blank_component, then build with scope_component_id); the blank component already has an unstyled root block, so set the inner class on it instead of adding a wrapper. Page main only accepts components. Slot names: `update_prop` refuses slot props; `set_display_name` on the slot element renames the slot. Slots can carry classes and attributes (style the grid on the slot itself). A second class like `g-p-base` on `cf-intro` needs an empty combo style first (create_style name `g-p-base`, parent `cf-intro`), then set_style with both. DOM elements (e.g. `li`) bind their text to a prop with set_settings key `text`; Text Blocks can only be div-like tags. A blank component's root block has a bindable `text` setting, so a one-element text component (e.g. a list point) needs no child. Repeating items (points, tags) go in a slot of small components rather than fixed numbered props. Content switches (asset type and similar) work well as component variants with variant styles showing the right element. whtml turns `<button>` into a link and drops classes: add a DOM `button` and set classes after. Text Blocks bind text, plain spans can't.

## 1. Review and plan (always before building)

1. Figma: load figma-design-to-code, then get_design_context on the desktop and mobile nodes. Note sizes in rem, annotations, and the section background.
2. Old site: open the matching section in the browser (`docs/old-site-audit.md` > Home page map) and read its code in `docs/old-site/index.js`. Measure with scripts, not screenshots.
3. Repo and Webflow: read the closest existing block (`assets/js/blocks/hero-homepage.js`) and component tree (get_all_elements with scope_component_id).
4. Send a short plan: what the design is, Webflow structure and props, Section Theme / Background / spacing, repo files, motion, improvements over the old site, and decisions needed. Wait for the go.

## 2. Webflow build

- Component `<Name> Inner`, group `4 - Section Partials`, root class `<block-name>-inner`, children use a short prefix (`hh-` for hero homepage). Text gets the prefix class plus a `g-*` combo.
- Semantic tags (`h2`, `ul`/`li`, `figure`, `button`), real `img` with alt text, `loading="lazy"` below the fold, fixed sizes so nothing shifts.
- Sizes that differ between Figma desktop (1440) and mobile (393) are one fluid `clamp()` across 393 to 1440, never breakpoint overrides. Breakpoints are only for layout changes (column count, stacking). Formula in rem: slope = (desktop - mobile) / 65.4375, intercept = mobile - slope * 24.5625, value `clamp(mobile, intercept + slope*100 vw, desktop)`. Write plain numbers: a `var()` inside the value gets collapsed into a single variable binding by the Webflow MCP.
- Sizes in rem; tokens via variable_as_value; breakpoint overrides with set_variant_styles or update_style. With a variable value use `grid-row-gap`, not `row-gap`. Gradients with `var()` collapse into one binding: write hex/rgba.
- Props: text as textContent, media as image + altText, video as string (direct MP4). Group props. Bind with set_settings (`text`, `assetId`, `altText`, attribute `value_binding`).
- Motion hooks are attributes in the markup: `data-reveal`, `data-reveal-group`, `data-parallax`, `data-cursor-text`, `data-hover-video` (value = MP4 link). Cards use the `g-card` / `g-card-media` combos for the shared image hover. Hidden start states are set by JS, so the Designer shows the final state.
- Place: Section instance into the page's `main.g-main` with the Inner in the slot, set Class = block name, Theme, Background, Top / Bottom. Always rename the Section instance (set_display_name) to the block name in Title Case, like "Work Listing" or "Accordion With Media"; never leave it as "Section". Sections land at the end; ask the developer to drag them into place.
- CMS: the MCP can create collections and fields, and connect a collection list's source, but can't set sort / filters or bind CMS fields on a list inside a component definition ("not inside a CMS context"). Build the list, then list those steps for the developer to finish in the Designer.
- Page slots (`main`) accept only components: create a blank component, build inside it with `scope_component_id`, then insert it. Nothing can be inserted or moved next to a component instance, so new Sections land at the end of `main`.
- File uploads: Webflow's upload host (S3) and CDN are blocked from both Claude's sandbox and the device shell. Ask the developer to drag files into the Assets panel, then use the asset IDs/URLs (list_assets) for CMS items and props.
- Rich text prop content can't be formatted through the MCP (heading level, italic, bold): give the developer the exact formatting to apply.
- Save element IDs to a scratch file as you go (the MCP connection drops). Grouped variant props render as `data-wf--<component>--<group>-<prop>`.

## 3. Repo

- Reveals and parallax need no block JS (`docs/components.md` > Reveals, Parallax). Write a block only for section-specific behavior.
- Block `assets/js/blocks/<block-name>.js`, Opnovix style: `defineBlock('section.<block-name>', (els, baunfire) => {...})`, constants at the top, `script()` loops `els.forEach(self => { handleX(self); })`, named handle functions, `script()` at the end, return a cleanup for listeners and observers. No comments.
- Intro motion above the fold: listen for `baunfire:intro` and add tweens to `detail.tl` at offsets from `tl.labels.afterHeading`, with a fallback timer.
- Reusable functions go in `assets/js/helpers/`; shared partial CSS in `assets/css/theme/` (imported in `tailwind.css`); `assets/css/blocks/<block-name>.css` only for one section. Bare nested CSS, no `@layer`, rem, hover rules inside `(hover: hover) and (pointer: fine)`.
- Eases from motion.json (`signature`, `neutral`, `respond`, ...). Respect `window.__reduceMotion`.
- Scroll-locked sections: CSS sticky in a tall wrapper, never ScrollTrigger `pin`, and the scrubbed range starts before the lock and ends after it, so the motion carries through (`docs/old-site-audit.md` > Scroll-driven sections).
- Build in the device shell:
  - CSS: `npx tailwindcss -i assets/css/theme/tailwind.css -o assets/css/bundles/styles.css --postcss --minify`
  - JS (node_modules hold the Windows esbuild): `ESBUILD_BINARY_PATH=$HOME/esb/node_modules/@esbuild/linux-x64/bin/esbuild node build/compile-scripts.js` (install `@esbuild/linux-x64` into `$HOME/esb` first if missing).

## 4. Verify

- Before publish: a Playwright page in the cloud workspace with the built bundles and markup that mirrors Webflow, at 1440 and 375. Check console errors, start and end states, cleanup on page change, reduced motion. Chromium there needs webm test videos.
- After the developer publishes: probe https://baunfirev2.webflow.io in the browser and compare timing with the old site.

## 5. Deliver

- Update `docs/components.md` (structure, props, motion), `docs/rebuild-plan.md` (step status and Current state), `docs/decisions.md` (anything decided), and this skill if an ID or step changed.
- Short summary plus release notes: Webflow changes, repo files, what the developer must do (push, publish, drag the section, fill props).
