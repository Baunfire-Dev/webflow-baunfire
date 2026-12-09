# Design tokens

Applied to Baunfire V2 on 2026-11-04. Fluid values were written through the Baunfire Toolkit app and verified against the variables afterwards.

CSS names follow Webflow's pattern: collection `Palette`, variable `brand/lavender` becomes `--_palette---brand--lavender`.

## Fluid Sizing

| Variable | Value |
|---|---|
| viewport/min | 24.5625 (393px, Figma mobile frame) |
| viewport/max | 90 (1440px, Figma desktop frame) |

Fluid values interpolate between these two widths with `clamp()`.

## Palette

| Variable | Value | Figma name |
|---|---|---|
| brand/lavender | `#C8A3EF` | Lavender |
| brand/sky | `#70D6FF` | Sky Blue |
| brand/lime | `#CDFF06` | Lime Green |
| brand/sand | `#F7EFE9` | Sand |
| neutral/black | `#000000` | Black |
| neutral/off-black | `#1C180E` | Off-Black |
| neutral/dark-gray | `#3D3D3D` | Dark Gray |
| neutral/grey-text | `#474545` | Functional / Dark Grey - Text |
| neutral/sub-copy | `#4D4D4D` | Off Black - sub copy |
| neutral/line-art | `#CCCCCC` | Off Black - Line art |
| neutral/keyline | `#E6E5D9` | Keyline Silver |
| neutral/hairline | `#E5E5E5` | Hairline color |
| neutral/white | `#FFFFFF` | White |

State colors removed.

## Theme

| Variable | Points to |
|---|---|
| text/primary | neutral/black |
| text/secondary | neutral/sub-copy |
| text/accent | brand/lavender |
| surface/page | neutral/white |
| surface/subtle | brand/sand |
| border/default | neutral/hairline |
| button/primary-bg | neutral/black |
| button/primary-text | neutral/white |

Gradients (Figma "Gradients" frame: white bg + purple, black bg + purple, white bg + sand) are not variables yet. They come with the global shell in step 3.

## Typography

Fonts uploaded to Webflow: Avantt 600/800, Graphik 400/500, GT Super Text 400 italic.

| Variable | Value |
|---|---|
| font/heading | Avantt |
| font/body | Graphik |
| font/serif | GT Super Text |

Verified against Figma's computed CSS (`get_design_context` on the Typography frame). Tracking is percent for every style except Eyebrow, which is a fixed 1px.

| Style | size | line-height | tracking | weight | Figma desktop / mobile |
|---|---|---|---|---|---|
| display | fluid 36 → 80 | 100% | -0.04em | 800 | 80 / 36, uppercase |
| h1 | fluid 32 → 56 | 100% | -0.04em | 600 | 56 / 32 |
| serif-h1 | fluid 32 → 56 | 120% | -0.04em | 400 | 56 / 32 |
| h2 | fluid 28 → 40 | 120% | -0.04em | 600 | 40 / 28 |
| h3 | fluid 20 → 28 | 120% | -0.01em | 600 | 28 / 20 |
| h4 | 1rem | 130% | -0.03em | 500 | 16 |
| quote-1 | fluid 20 → 28 | 160% | -0.02em | 400 | 28 / 20 |
| quote-2 | 1.25rem | 150% | -0.01em | 400 | 20 |
| p-base (Body 1) | 1rem | 180% | -0.01em | 400 | 16 |
| p-sm (Body 2) | 0.875rem | 180% | -0.01em | 400 | 14 |
| p-xs (Body 3) | 0.75rem | 130% | 0 | 400 | 12 |
| caption | 0.75rem | 130% | 0 | 400 | 12 |
| eyebrow | 0.75rem | 150% | 0.0625rem (1px) | 400 | 12, uppercase |
| button | 1rem | 180% | -0.01em | 400 | 16 (Body 1) |

p-lg removed. h5 and h6 are required by the Baunfire Toolkit and stay (24 → 20 and 20 → 18, no Figma equivalent; unused).

Figma mobile differences not covered by variables, set as `small` breakpoint overrides on the classes (a toolkit "Rewrite all styles" would undo these):

- `.g-h1` line height 120% on mobile (100% on desktop).
- `.g-p-sm` line height 160% on mobile (180% on desktop).
- `.g-quote-2` line height 160% on mobile (150% on desktop).
- Tracking desktop/mobile differences are handled by the toolkit (fluid tracking per style).

## Spacing

Fixed values on all screens, except the fluid `space/3xl-xl`, `space/4xl-xl` and `space/4xl-2xl`.

| Variable | Value | Figma |
|---|---|---|
| space/3xs | 0.25rem | XXXS 4 |
| space/2xs | 0.5rem | XXS 8 |
| space/xs | 1rem | XS 16 |
| space/sm | 1.5rem | S 24 |
| space/md | 2rem | BASE 1 32 |
| space/lg | 3rem | BASE 2 48 |
| space/xl | 4rem | LG 64 |
| space/2xl | 6rem | XL 96 |
| space/3xl | 7.5rem | XXL 120 |
| space/4xl | 10rem | XXXL 160 |
| space/3xl-xl | fluid 7.5rem → 4rem (120 at 1440 to 64 at 393), same formula as container/padding | XXL 120 desktop / LG 64 mobile. Spacer variant **3xl → xl** (`ec14290e-a9e6-0754-9bc2-aa1badc32c8e`), so Section Top / Bottom can pick it (Rich, Nov 21 2026) |
| space/4xl-xl | fluid 10rem → 4rem (160 at 1440 to 64 at 393), same formula | XXXL 160 desktop / LG 64 mobile. Spacer variant **4xl → xl** (`37ee8441-004d-929d-f159-af342dd4a058`) (Rich, Dec 1 2026) |
| space/4xl-2xl | fluid 10rem → 6rem (160 at 1440 to 96 at 393), same formula (`clamp(6rem, …, 10rem)`, about `4.4986rem + 6.1127vw`) | XXXL 160 desktop / XL 96 mobile. Spacer variant **4xl → 2xl**. Default section spacing for Home blocks after Jeff's mobile review (Dec 9 2026): Work Listing, Accordion With Media, Carousel Image Cards and 3 Column Cards have no inner padding any more and take it from Section Top / Bottom. Inner pages (Dec 9 2026): the 120 to 160 inner padding on Text Items With Media, Team Carousel, Content Careers, FAQ Accordion, Client Listing, Content Testimonials, Carousel Icon Cards and the dark Content Feature top is now `var(--_spacing---space--4xl-2xl)` on the inner class, so phones get 96 and desktop keeps 160 |
| space/4xl-none | fluid 10rem → 0 (160 at 1440 to 0 at 393), same formula (`clamp(0rem, …, 10rem)`) | XXXL 160 desktop / nothing on phones. Spacer variant **4xl → None** (`1ebf5763-208c-8657-7a8e-3948c8b70c97`). Services Content Feature Top: on phones the gap under the Secondary Hero is only the hero's 64 bottom padding (Jeff's mobile design); from 992 the pull-up in `blocks/content-feature.css` subtracts this same variable, so desktop is unchanged (Rich, Dec 9 2026) |
| container/max | 90rem | 1440 at 16px root, caps at 1920px when the root reaches 21.33px (matches the old site's 90em). Content is 1280 at 1440 after padding |
| container/padding | fluid 20 → 80 | 80 desktop / 20 mobile |
| button/padding-y | 1rem | XS 16 |
| button/padding-x | 2rem | BASE 1 32 |
| button/radius | 100rem | pill |
| radius/base | 0.375rem | Radius/Mobile 6 |

## Grid

| | Desktop | Mobile |
|---|---|---|
| Frame | 1440 | 393 |
| Side margin | 80 | 20 |
| Columns | 12 | 4 |
| Gutter | 24 | 16 |
| Content width | 1280 | 353 |

## Buttons (Figma UI frame, verified)

- Primary black: black bg, white Body 1 text, lime arrow, padding 16 / 32, gap 16, radius pill.
- Primary white: white bg, black Body 1 text, lavender arrow, same sizing.
- Nav CTA: lavender bg, black Body 2 (14px) text, black arrow, padding 8 / 24, gap 8, radius pill.

## Button component (V2)

Webflow component `Button` (`2fe98012-67fe-ba40-250e-8030e300c402`), root `.g-btn` link with `[.g-btn-icon, .g-btn-text, .g-btn-icon]`. Both icons are `aria-hidden` spans holding the arrow SVG embed (stroke `currentColor`). The leading one has the combo class `is-lead` (opacity 0, `margin-left: -2.25rem`, Nav variant `-1.75rem`, `translateX(-3em)`) so it stays hidden in the Designer too.

| Variant | Background | Text | Arrow | Padding | Gap |
|---|---|---|---|---|---|
| Black (base) | neutral/black | white | brand/lime | 16 / 32 | 16 |
| White | neutral/white | black | brand/lavender | 16 / 32 | 16 |
| Nav | brand/lavender | black, 14px | black | 8 / 24 | 8 |

Hover animation lives in `assets/css/theme/hovers.css`, copied from the old site: leading arrow slides in, text shifts by `--g-btn-shift` (arrow width + gap: 2.25rem, Nav 1.75rem), trailing arrow slides out, 0.7s signature ease. The Nav override targets Webflow's variant class `.w-variant-90e56e4c-2568-47b3-3a95-2572a1efbc4e`; if that variant is ever recreated, update the class in `hovers.css`.

## Heading component (V2)

Variants: Base (H2 look), H1, H3, H4, H5, H6, Display, Serif H1. Each overrides `.g-heading` with the matching typography variables.

## Tag styles

Body and h1-h6 defaults come from the Toolkit block in the Global Styles component (second embed), so they show in the Designer too and update when values change in the Toolkit. `assets/css/theme/global.css` only adds what the Toolkit doesn't: `strong` at 500 and links underlined in lavender.

## Root scaling

Opnovix's formula, tuned to match the old Baunfire site on desktop. Below the Toolkit end line in that same Global Styles embed, `html` font-size is 16px up to a 1440px viewport, grows linearly to 21.33px at 1920px, then stays there (`--size-unit` 16 → `--size-unit-max` 21.3333 over `--size-container-min` 1440 → `--size-container-max` 1920). That equals the old site's `100vw / 90` from 1440 up, so large desktops look the same size as before. Mobile to desktop is handled by the Toolkit clamps (viewport min 393px → max 1440px), which are at their max by 1440, so above that everything scales together. Below 1440 we deliberately don't shrink like the old site did (it dropped body text to 11-14px on laptops).

Small-screen band (trial, added for folding-phone cover screens): below 393px the root scales with the screen, 16px at 393 down to 13.03px at 320, then holds (`@media (max-width: 392px)` in the same embed, `--size-small-min` 320 / `--size-small-max` 393). Everything in rem scales with it, so 280-375 screens fit the 393 design instead of overflowing. At 320 and below: body 13px, 12px text 9.8px, H2-size menu links 22.8px, logo 103px (same as the old site there).

## Links

- Link 1: Body 1 size, line height 160%, underline in lavender.
- Link 2: 12px, line height 130%, underline.

## Baunfire Toolkit app

Token values are managed through the Baunfire Toolkit Webflow app (Apps panel, Project > Edit design values) (tabs: Range and fonts, Type, Colors, Buttons, Spacing). It reads the variables, takes desktop and mobile px, and writes the fluid `clamp()` values itself. Use it for any fluid value: the Webflow MCP fails on custom (`clamp`/`calc`) variable values.

Type tab entries (tracking is px, desktop / mobile):

| Style | Font | Desktop | Mobile | Line % | Tracking D | Tracking M | Weight |
|---|---|---|---|---|---|---|---|
| H1 | Heading | 56 | 32 | 100 | -2.24 | -1.28 | 600 |
| H2 | Heading | 40 | 28 | 120 | -1.6 | -1.12 | 600 |
| H3 | Heading | 28 | 20 | 120 | -0.28 | -0.8 | 600 |
| H4 | Body (Graphik Medium) | 16 | 16 | 130 | -0.48 | -0.48 | 500 |
| H5, H6 | off | | | | | | |
| Paragraph LG | off | | | | | | |
| Paragraph Base | Body | 16 | 16 | 180 | -0.16 | -0.16 | 400 |
| Paragraph SM | Body | 14 | 14 | 180 | -0.14 | -0.14 | 400 |
| Paragraph XS | Body | 12 | 12 | 130 | 0 | 0 | 400 |
| Caption | Body | 12 | 12 | 130 | 0 | 0 | 400 |
| Eyebrow | Body | 12 | 12 | 150 | 1 | 1 | 400 |
| Button text | Body | 16 | 16 | 180 | -0.16 | -0.16 | 400 |
| Display (add) | Heading | 80 | 36 | 100 | -3.2 | -1.44 | 800 (UPPER) |
| Serif H1 (add) | Serif | 56 | 32 | 120 | -2.24 | -0.96 | 400 |
| Quote 1 (add) | Body | 28 | 20 | 160 | -0.56 | -0.4 | 400 |
| Quote 2 (add) | Body | 20 | 20 | 150 | -0.2 | -0.4 | 400 |

Range: 393 to 1440. Container padding: 80 desktop, 20 mobile.

The toolkit runs in a cross-origin iframe, so Claude can only drive it through Claude in Chrome (click and type, no scripting). The Webflow MCP cannot write custom `clamp()` values; use the toolkit for those.
