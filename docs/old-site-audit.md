# Previous build audit

Site: Baunfire `69a5854a350b449976bf97ac` (baunfire.webflow.io, password protected). Reference only, nothing is copied over wholesale.

## How code is loaded

No site or page custom code. Two components on every page:

- `global-before`: embed loading `lenis.css` and `https://slater.app/19266/56824.css` (style.css), plus gradient layers, navigation, custom cursor, page transition panel and an animated grid overlay.
- `global-after`: embed loading GSAP 3.14.2 (ScrollTrigger, CustomEase, SplitText, DrawSVGPlugin, Flip, Draggable, InertiaPlugin, Observer), Lenis 1.3.17, Barba 2.10.3, then `https://slater.app/19266/56823.js` (index.js).

The slater.app files are not reachable from Claude's network. They need to be downloaded into `docs/old-site/` or slater.app allowed.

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
