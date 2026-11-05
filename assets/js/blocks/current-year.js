import { defineBlock } from '../app/baunfire.js';

export default defineBlock('[data-current-year]', (els) => {
    const script = () => {
        const year = String(new Date().getFullYear());
        els.forEach(self => { self.textContent = year; });
    };

    script();
});
