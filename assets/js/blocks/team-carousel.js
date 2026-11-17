import { defineBlock } from '../app/baunfire.js';
import { createLoopSlider } from '../helpers/loop-slider.js';

export default defineBlock('section.team-carousel', (els) => {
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

        const cards = [...track.children];
        if (cards.length < 2) return;

        const prev = self.querySelector('[data-carousel-prev]');
        const next = self.querySelector('[data-carousel-next]');
        const dotsWrap = self.querySelector('[data-carousel-dots]');
        const local = new AbortController();
        const opts = { signal: local.signal };
        const state = { index: 0, perView: 1, pages: 0, dots: [] };
        let slider = null;

        const buildDots = () => {
            if (!dotsWrap) return;

            dotsWrap.innerHTML = Array.from({ length: state.pages }, (_, i) => dotHTML(i)).join('');
            dotsWrap.hidden = state.pages < 2;
            state.dots = [...dotsWrap.children];
            state.dots.forEach((dot, i) => dot.addEventListener('click', () => slider?.goTo(i * state.perView), opts));
        };

        const render = (index) => {
            state.index = index;

            if (slider) {
                state.perView = Math.max(1, Math.floor(viewport.clientWidth / slider.step));
                const pages = Math.ceil(cards.length / state.perView);
                if (pages !== state.pages) {
                    state.pages = pages;
                    buildDots();
                }
            }

            const page = Math.min(state.pages - 1, Math.floor(index / state.perView));
            state.dots.forEach((dot, i) => dot.setAttribute('aria-current', i === page ? 'true' : 'false'));
        };

        slider = createLoopSlider({ viewport, track, cards, jump: JUMP, onChange: render });
        render(0);

        const observer = new ResizeObserver(() => render(state.index));
        observer.observe(viewport);

        self.toggleAttribute('data-carousel-scrollable', true);
        prev?.addEventListener('click', () => slider.prev(), opts);
        next?.addEventListener('click', () => slider.next(), opts);

        cleanups.push(() => {
            local.abort();
            observer.disconnect();
            slider.destroy();
            self.removeAttribute('data-carousel-scrollable');
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
