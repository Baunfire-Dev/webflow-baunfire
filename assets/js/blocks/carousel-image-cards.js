import { defineBlock } from '../app/baunfire.js';
import { createCardSlider } from '../helpers/card-slider.js';

const QUERY = '(min-width: 768px)';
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
        let stop = null;

        const update = () => {
            stop?.();
            stop = media.matches ? handleSlider(viewport, track, cards, tabs) : null;
        };

        update();
        media.addEventListener('change', update, { signal });
        stops.push(() => stop?.());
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
