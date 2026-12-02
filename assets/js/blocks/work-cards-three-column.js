import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-cards-three-column', (els) => {
    const SIZES = '(max-width: 767px) calc(100vw - 2.5rem), 44vw';
    const SHOW = 2;

    const script = () => {
        els.forEach(self => {
            handleRandom(self);
            handleSizes(self);
        });
    };

    const handleRandom = (self) => {
        const list = self.querySelector('.wctc-list');
        if (!list) return;

        const here = toPath(location.href);
        const items = [...list.children];
        const pool = items.filter(item => toPath(item.querySelector('a.wl-card')?.href) !== here);

        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        const picked = pool.slice(0, SHOW);
        items.filter(item => !picked.includes(item)).forEach(item => item.remove());
        list.prepend(...picked);
    };

    const toPath = (href) => {
        if (!href) return '';
        return new URL(href, location.href).pathname.replace(/\/$/, '');
    };

    const handleSizes = (self) => {
        self.querySelectorAll('.wctc-list img.wl-image[srcset]').forEach(img => {
            img.sizes = SIZES;
        });
    };

    script();
});
