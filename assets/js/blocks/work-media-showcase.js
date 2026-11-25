import { defineBlock } from '../app/baunfire.js';
import { reserveRatio } from '../helpers/ratio.js';

export default defineBlock('section.work-media-showcase', (els) => {
    const SIZES = '(min-width: 1440px) 1065px, 74vw';

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleImages(self);
        });
    };

    const handleImages = (self) => {
        const images = self.querySelectorAll('.wms-image');
        images.forEach(img => { if (img.srcset) img.sizes = SIZES; });
        cleanups.push(reserveRatio(images));
    };

    script();

    return () => cleanups.forEach(fn => fn());
});
