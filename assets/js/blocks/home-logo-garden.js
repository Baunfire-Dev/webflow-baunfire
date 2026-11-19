import { defineBlock } from '../app/baunfire.js';
import { onIntro, introAt } from '../helpers/intro.js';

export default defineBlock('section.home-logo-garden', (els, baunfire) => {
    const ROW = { y: '1em', duration: 1.5, ease: 'expo.out', stagger: 0.1, offset: 0.4325, start: 'top 75%' };
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleRows(self);
        });
    };

    const getRows = (items) => {
        const rows = new Map();

        items.forEach(item => {
            const top = Math.round(item.getBoundingClientRect().top);
            rows.set(top, [...(rows.get(top) || []), item]);
        });

        return [...rows.keys()].sort((a, b) => a - b).map(top => rows.get(top));
    };

    const reveal = (row) => gsap.to(row, {
        y: 0,
        autoAlpha: 1,
        duration: ROW.duration,
        ease: ROW.ease,
        clearProps: 'opacity,visibility,transform',
    });

    const handleRows = (self) => {
        const logos = self.querySelector('.hlg-logos');
        const items = [...self.querySelectorAll('.hlg-item')];
        if (!logos || !items.length) return;

        logos.dataset.ignore = 'true';
        if (window.__reduceMotion?.matches) return;

        const rows = getRows(items);
        const fold = window.innerHeight;
        const now = rows.filter(row => row[0].getBoundingClientRect().top < fold);
        const later = rows.filter(row => !now.includes(row));

        baunfire.ctx.add(() => gsap.set(items, { y: ROW.y, autoAlpha: 0 }));

        if (now.length) {
            cleanups.push(onIntro(self, {
                add: (tl) => now.forEach((row, i) => tl.add(reveal(row), introAt(tl, ROW.offset) + i * ROW.stagger)),
                show: () => baunfire.ctx.add(() => now.forEach((row, i) => reveal(row).delay(i * ROW.stagger))),
            }));
        }

        later.forEach(row => {
            baunfire.ctx.add(() => ScrollTrigger.create({
                trigger: row[0],
                start: ROW.start,
                once: true,
                onEnter: () => baunfire.ctx.add(() => reveal(row)),
            }));
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
