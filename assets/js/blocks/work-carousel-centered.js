import { defineBlock } from '../app/baunfire.js';
import { createLoopCarousel } from '../helpers/loop-carousel.js';

export default defineBlock('section.work-carousel-centered', (els) => {
    const JUMP = { duration: 1.2, ease: 'respond' };
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleCarousel(self);
        });
    };

    const handleCarousel = (self) => {
        const cleanup = createLoopCarousel(self, { jump: JUMP });
        if (cleanup) cleanups.push(cleanup);
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
