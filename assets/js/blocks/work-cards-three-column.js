import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-cards-three-column', (els) => {
    const SIZES = '(max-width: 767px) calc(100vw - 2.5rem), 29vw';

    const script = () => {
        els.forEach(self => {
            handleSizes(self);
        });
    };

    const handleSizes = (self) => {
        self.querySelectorAll('.wctc-list img.wl-image[srcset]').forEach(img => {
            img.sizes = SIZES;
        });
    };

    script();
});
