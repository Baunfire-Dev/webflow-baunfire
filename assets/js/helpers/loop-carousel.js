import { createLoopSlider } from './loop-slider.js';

const dotHTML = (i) => `<button type="button" class="g-carousel-dot" aria-label="Go to slide ${i + 1}"></button>`;

export const createLoopCarousel = (self, { jump }) => {
    const viewport = self.querySelector('[data-carousel-viewport]');
    const track = self.querySelector('[data-carousel-track]');
    if (!viewport || !track) return null;

    const cards = [...track.children];
    if (cards.length < 2) return null;

    const prev = self.querySelector('[data-carousel-prev]');
    const next = self.querySelector('[data-carousel-next]');
    const dotsWrap = self.querySelector('[data-carousel-dots]');
    const local = new AbortController();
    const opts = { signal: local.signal };
    const state = { dots: [] };
    let slider = null;

    const buildDots = () => {
        if (!dotsWrap) return;

        dotsWrap.innerHTML = cards.map((_, i) => dotHTML(i)).join('');
        state.dots = [...dotsWrap.children];
        state.dots.forEach((dot, i) => dot.addEventListener('click', () => slider?.goTo(i), opts));
    };

    const render = (index) => {
        state.dots.forEach((dot, i) => dot.setAttribute('aria-current', i === index ? 'true' : 'false'));
    };

    buildDots();
    slider = createLoopSlider({ viewport, track, cards, jump, onChange: render });
    render(0);

    self.toggleAttribute('data-carousel-scrollable', true);
    prev?.addEventListener('click', () => slider.prev(), opts);
    next?.addEventListener('click', () => slider.next(), opts);

    return () => {
        local.abort();
        slider.destroy();
        self.removeAttribute('data-carousel-scrollable');
    };
};
