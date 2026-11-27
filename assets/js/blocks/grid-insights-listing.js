import { defineBlock } from '../app/baunfire.js';
import { introUnderHero } from '../helpers/under-hero.js';
import { loadFinsweetList, revealLoaded } from '../helpers/load-more.js';

const SIZES = {
    card: '(max-width: 767px) calc(100vw - 2.5rem), 29vw',
    wide: '(max-width: 767px) 1px, 112vw',
};

export default defineBlock('section.grid-insights-listing', (els, baunfire) => {
    const ctx = baunfire.ctx;
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            introUnderHero(self, '.gil-item', 3);
            handleLoaded(self);
        });
        cleanups.push(loadFinsweetList());
    };

    const handleLoaded = (self) => {
        const list = self.querySelector('.gil-list');
        if (!list) return;

        handleSizes(list);
        cleanups.push(revealLoaded(list, ctx, handleSizes));
    };

    const handleSizes = (root) => {
        root.querySelectorAll('img.gil-image[srcset]').forEach(img => {
            img.sizes = SIZES.card;
        });
        root.querySelectorAll('img.gil-image-wide[srcset]').forEach(img => {
            img.sizes = SIZES.wide;
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
