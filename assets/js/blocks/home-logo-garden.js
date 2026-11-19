import { defineBlock } from '../app/baunfire.js';
import { onIntro, introAt } from '../helpers/intro.js';
import { isUnderHero } from '../helpers/under-hero.js';

export default defineBlock('section.home-logo-garden', (els, baunfire) => {
    const ROW = { y: '4em', introY: '1em', duration: 1.5, ease: 'expo.out', stagger: 0.1, offset: 0.4325, start: 'top 75%' };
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

    const handleGroup = (logos) => {
        const group = logos.closest('[data-reveal-group]');
        if (!group) return;

        const others = [...group.children].filter(child => child !== logos && child.getClientRects().length);
        if (!others.length) group.removeAttribute('data-reveal-group');
    };

    const handleRows = (self) => {
        const logos = self.querySelector('.hlg-logos');
        const items = [...self.querySelectorAll('.hlg-item')];
        if (!logos || !items.length) return;

        logos.dataset.ignore = 'true';
        handleGroup(logos);
        if (window.__reduceMotion?.matches) return;

        const rows = getRows(items);
        const playRows = (tl, at = 0) => rows.forEach((row, i) => tl.add(reveal(row), at + i * ROW.stagger));

        const intro = isUnderHero(self) && logos.getBoundingClientRect().top < window.innerHeight;
        baunfire.ctx.add(() => gsap.set(items, { y: intro ? ROW.introY : ROW.y, autoAlpha: 0 }));

        if (intro) {
            cleanups.push(onIntro(self, {
                add: (tl) => playRows(tl, introAt(tl, ROW.offset)),
                show: () => baunfire.ctx.add(() => playRows(gsap.timeline())),
            }));
            return;
        }

        baunfire.ctx.add(() => ScrollTrigger.create({
            trigger: logos,
            start: ROW.start,
            once: true,
            onEnter: () => baunfire.ctx.add(() => playRows(gsap.timeline())),
        }));
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
