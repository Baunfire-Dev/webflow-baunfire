import { defineBlock } from '../app/baunfire.js';
import { reserveRatio } from '../helpers/ratio.js';

export default defineBlock('section.client-listing', (els) => {
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            self.querySelector('.cli-nav')?.setAttribute('data-anchor-align', 'center');
            cleanups.push(reserveRatio(self.querySelectorAll('.cli-image')));
        });
    };

    script();

    return () => cleanups.forEach(fn => fn());
});
