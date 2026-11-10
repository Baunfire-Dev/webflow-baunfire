import { defineBlock } from '../app/baunfire.js';
import { createCardSlider } from '../helpers/card-slider.js';

const MODE = 'scroll';
const QUERY = '(min-width: 768px)';
const SCROLL_QUERY = '(min-width: 992px)';
const SCROLL = { scrub: true, lead: 0.5, hold: 0.4 };
const DURATION = 1.5;
const EASE = 'signature';
const ZOOM = { scale: 0.95, in: 0.6, out: 0.9 };
const KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

let uid = 0;

export default defineBlock('section.carousel-image-cards', (els) => {
    const controller = new AbortController();
    const { signal } = controller;
    const stops = [];

    const script = () => {
        els.forEach(self => handleCarousel(self));
    };

    const handleCarousel = (self) => {
        const viewport = self.querySelector('[data-carousel-viewport]');
        const track = self.querySelector('[data-carousel-track]');
        if (!viewport || !track) return;

        const cards = [...track.querySelectorAll(':scope > .cc-card')];
        if (!cards.length) return;

        const tabs = handleTabs(self.querySelector('[data-carousel-tabs]'), cards);
        const media = window.matchMedia(QUERY);
        const scrollMedia = window.matchMedia(SCROLL_QUERY);
        const scroll = MODE === 'scroll';
        let stop = null;

        self.toggleAttribute('data-carousel-scroll', scroll);

        const update = () => {
            stop?.();
            stop = scroll && scrollMedia.matches ? handleScroll(self, viewport, track, cards) ?? handleSlider(viewport, track, cards, tabs)
                : media.matches ? handleSlider(viewport, track, cards, tabs)
                : null;
        };

        update();
        media.addEventListener('change', update, { signal });
        scrollMedia.addEventListener('change', update, { signal });
        stops.push(() => {
            stop?.();
            self.removeAttribute('data-carousel-scroll');
        });
    };

    const handleTabs = (list, cards) => {
        if (!list) return [];

        list.replaceChildren();

        return cards.map((card, i) => {
            const label = card.querySelector('.cc-tab')?.textContent.trim()
                || card.querySelector('.cc-title')?.textContent.trim()
                || `${i + 1}`;

            card.id ||= `carousel-card-${++uid}`;

            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'cc-tab g-p-sm';
            tab.textContent = label;
            tab.setAttribute('aria-controls', card.id);
            list.append(tab);

            return tab;
        });
    };

    const handleSlider = (viewport, track, cards, tabs) => {
        const local = new AbortController();
        const opts = { signal: local.signal };

        const slider = createCardSlider({
            viewport,
            track,
            cards,
            jump: { duration: DURATION, ease: EASE },
            zoom: { ...ZOOM, ease: EASE },
            onChange: (i) => tabs.forEach((tab, j) => tab.toggleAttribute('data-active', j === i)),
        });

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => slider.goTo(i), opts);
            tab.addEventListener('keydown', (e) => handleKeys(e, tabs, i), opts);
        });

        return () => {
            local.abort();
            slider.destroy();
            tabs.forEach(tab => tab.removeAttribute('data-active'));
        };
    };

    const handleScroll = (self, viewport, track, cards) => {
        const local = new AbortController();
        const main = viewport.parentElement;
        const pin = main.parentElement.matches('.cc-pin') ? main.parentElement : null;
        if (!pin) return null;

        const layout = { top: 0, lead: 0, tail: 0 };

        const distance = () => Math.max(0, track.offsetWidth - main.clientWidth);

        const measure = () => {
            const vh = window.innerHeight;
            const height = main.offsetHeight;
            const rows = viewport.getBoundingClientRect();
            const box = main.getBoundingClientRect();
            const block = height <= vh ? height : rows.height;
            const offset = height <= vh ? 0 : rows.top - box.top;
            const travel = distance();

            layout.top = Math.round((vh - block) / 2 - offset);
            layout.lead = Math.round(Math.min(vh - layout.top, vh * SCROLL.lead));
            layout.tail = Math.round(vh * SCROLL.lead);

            const hold = Math.max(travel * SCROLL.hold, travel - layout.lead - layout.tail);
            self.style.setProperty('--cc-top', `${layout.top}px`);
            pin.style.height = `${Math.round(height + hold)}px`;
        };

        gsap.set(track, { x: 0 });
        measure();

        const tween = gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
                trigger: pin,
                start: () => `top ${layout.top + layout.lead}px`,
                end: () => `bottom ${layout.top + main.offsetHeight - layout.tail}px`,
                scrub: SCROLL.scrub,
                invalidateOnRefresh: true,
                onRefreshInit: measure,
            },
        });

        track.addEventListener('focusin', (e) => {
            const card = cards.find(item => item.contains(e.target));
            const st = tween.scrollTrigger;
            if (!card || !distance()) return;

            const target = st.start + Math.min(1, card.offsetLeft / distance()) * (st.end - st.start);
            if (window.__lenis) window.__lenis.scrollTo(target, { immediate: true });
            else window.scrollTo(0, target);
        }, { signal: local.signal });

        ScrollTrigger.refresh();

        return () => {
            local.abort();
            tween.scrollTrigger?.kill();
            tween.kill();
            pin.style.removeProperty('height');
            self.style.removeProperty('--cc-top');
            gsap.set(track, { clearProps: 'transform' });
        };
    };

    const handleKeys = (e, tabs, i) => {
        if (!KEYS.includes(e.key)) return;
        e.preventDefault();

        const last = tabs.length - 1;
        const next = {
            ArrowRight: i === last ? 0 : i + 1,
            ArrowLeft: i === 0 ? last : i - 1,
            Home: 0,
            End: last,
        }[e.key];

        tabs[next].focus();
    };

    script();

    return () => {
        controller.abort();
        stops.forEach(stop => stop());
    };
});
