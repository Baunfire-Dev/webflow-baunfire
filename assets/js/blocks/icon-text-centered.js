import { defineBlock } from '../app/baunfire.js';
import { drawOnView } from '../helpers/ellipse.js';

export default defineBlock('section.icon-text-centered', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 66, loop: { grow: 2.1, shrink: 2.3, spin: 55, min: 0.03, max: 0.81, ease: [0.09, -0.09, 0.29, 1] } };
    const cleanups = [];

    els.forEach(self => {
        const path = self.querySelector('.itc-ellipse-path');
        if (path) cleanups.push(drawOnView(self, path, ELLIPSE, baunfire.ctx));
    });

    return () => cleanups.forEach(cleanup => cleanup());
});
