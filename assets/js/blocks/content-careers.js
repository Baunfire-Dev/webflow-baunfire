import { defineBlock } from '../app/baunfire.js';
import { drawOnView } from '../helpers/ellipse.js';

export default defineBlock('section.content-careers', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 66 };
    const cleanups = [];

    const handleRoles = (self) => {
        self.querySelectorAll('.ccr-role').forEach(role => {
            role.dataset.text = role.textContent.trim();
        });
    };

    els.forEach(self => {
        const path = self.querySelector('.ccr-ellipse-path');
        if (path) cleanups.push(drawOnView(self, path, ELLIPSE, baunfire.ctx));
        handleRoles(self);
    });

    return () => cleanups.forEach(cleanup => cleanup());
});
