import { defineBlock } from '../app/baunfire.js';
import { createCardCarousel } from '../helpers/card-carousel.js';

export default defineBlock('section.content-testimonials', (els) => {
    const JUMP = { duration: 0.4, ease: 'signature' };
    const CARDS = '.cts-card';

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleCarousel(self);
        });
    };

    const handleCarousel = (self) => {
        const cleanup = createCardCarousel(self, { cards: CARDS, jump: JUMP });
        if (cleanup) cleanups.push(cleanup);
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
