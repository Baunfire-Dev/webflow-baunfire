import { defineBlock } from '../app/baunfire.js';
import { createCardSlider } from '../helpers/card-slider.js';

export default defineBlock('section.carousel-icon-cards', (els) => {
    const JUMP = { duration: 0.4, ease: 'signature' };

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleCarousel(self);
        });
    };

    const dotHTML = (i) => `<button type="button" class="g-carousel-dot" aria-label="Go to slide ${i + 1}"></button>`;

    const handleCarousel = (self) => {
        const viewport = self.querySelector('[data-carousel-viewport]');
        const track = self.querySelector('[data-carousel-track]');
        if (!viewport || !track) return;

        const cards = [...track.querySelectorAll(':scope > .cic-card')];
        if (!cards.length) return;

        const prev = self.querySelector('[data-carousel-prev]');
        const next = self.querySelector('[data-carousel-next]');
        const dotsWrap = self.querySelector('[data-carousel-dots]');
        const local = new AbortController();
        const opts = { signal: local.signal };
        const state = { stops: [], current: 0, dots: [] };
        let slider = null;

        const goToStop = (k) => {
            const i = slider?.snaps.indexOf(state.stops[k]) ?? -1;
            if (i > -1) slider.goTo(i);
        };

        const buildDots = () => {
            if (!dotsWrap) return;

            dotsWrap.innerHTML = state.stops.map((_, i) => dotHTML(i)).join('');
            state.dots = [...dotsWrap.children];
            state.dots.forEach((dot, i) => dot.addEventListener('click', () => goToStop(i), opts));
        };

        const render = (index, snaps, active) => {
            const stops = [...new Set(snaps)];
            const rebuild = stops.length !== state.stops.length;

            state.stops = stops;
            state.current = stops.indexOf(snaps[index]);

            if (rebuild) buildDots();

            self.toggleAttribute('data-carousel-scrollable', active);
            if (prev) prev.disabled = state.current <= 0;
            if (next) next.disabled = state.current >= stops.length - 1;
            state.dots.forEach((dot, i) => dot.setAttribute('aria-current', i === state.current ? 'true' : 'false'));
        };

        slider = createCardSlider({ viewport, track, cards, jump: JUMP, onChange: render });

        prev?.addEventListener('click', () => goToStop(state.current - 1), opts);
        next?.addEventListener('click', () => goToStop(state.current + 1), opts);

        cleanups.push(() => {
            local.abort();
            slider.destroy();
            self.removeAttribute('data-carousel-scrollable');
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
