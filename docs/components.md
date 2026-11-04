# Components (Baunfire V2)

## Header

Webflow component `Header` (`dfaecc0c-c2fc-54f6-aa84-559567f9eeac`). Markup and layout classes live in Webflow; states and motion in `assets/css/theme/header.css`; behavior in `assets/js/site/header.js`.

### Structure

```
header.g-header [data-navigation-status] [data-theme-nav] [data-scrolling-started] [data-scrolling-direction]
  .g-container > .g-header-inner            grid 1fr auto 1fr on desktop so the pill is truly centred; flex at 991px and below
    a.g-header-logo [data-hover-logo]       logo SVG embed
    .g-header-panel                         desktop: holds the pill. 991px and below: full-screen menu (fixed, sand, clip-path wipe)
      .g-header-panel-inner [data-lenis-prevent]
        ul.g-header-links                   desktop pill; mobile big link list
          Header Link instances             one per nav item
        .g-header-contact                   mobile menu only
          .g-header-contact-col x2 (g-h4 title + a.g-header-contact-link)
    .g-header-actions
      .g-header-cta-desktop > Button (Nav variant)    hidden at 991px and below
      a.g-header-cta                                   "Contact" pill, shown at 991px and below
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
the header stops being fixed, the mobile menu content (contact block, mobile Contact pill, menu icon) is laid out under the bar, and each
group gets a dashed outline with a label. The live site always renders like Preview, even if an instance is left on Edit.
The variant prop is still called "Variant" (the API can't rename variant props). Renaming it to "Mode" in the Designer is safe:
the CSS matches the variant class and both `data-wf--header--variant="edit"` and `data-wf--header--mode="edit"`.

### Props

| Group | Props |
|---|---|
| Button | Button Text, Button Link, Mobile Button Text (default "Contact", uses Button Link) |
| Mobile menu | Contact 1/2 Title, Email, Link |

Nav links are Header Link instances, not Header props.

### States (attributes on `header.g-header`)

| Attribute | Values | Set by |
|---|---|---|
| `data-navigation-status` | not-active / active | burger, Esc, menu link click; closes when resized to 992px+ |
| `data-scrolling-started` | true after 50px | scroll |
| `data-scrolling-direction` | up / down (10px threshold) | scroll |
| `data-theme-nav` | light / dark | section themes (step 3b) |

### Motion and measurements (matched to the old site)

- Scrolling down after 50px hides the bar: logo, pill and actions move up 3em and fade, staggered 0.0667s. Scrolling up brings them back.
- Pill: rgba(0,0,0,.08) with a 10px blur; frosted rgba(234,233,232,.8) once scrolling starts (dark: rgba(46,45,44,.8)). Links 14px, -2% tracking.
- Desktop link hover and current page: dot slides in and the label shifts right 0.875rem.
- Logo hover: paths jump up 0.25em with a stagger and settle with an elastic ease.
- Mobile (991px and below): Contact pill (12px, 32px tall) and a 48x32 menu pill that turns lavender when open. The menu wipes down full screen
  (clip-path, 1s), links at H2 size with 1.6 line height, indented 1.25rem for the current-page dot, contact block 3rem below. Lenis stops while open.
- All 0.7s on the signature ease unless noted.
