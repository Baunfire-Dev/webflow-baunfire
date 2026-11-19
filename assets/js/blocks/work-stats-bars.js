import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-stats-bars', (els, baunfire) => {
    const ITEM = { y: '4rem', duration: 1.5, ease: 'expo.out', stagger: 0.15, start: 'top 75%' };
    const BAR = { duration: 1.4, ease: 'signature', delay: 0.1, offset: 0.15 };
    const triggers = [];

    const script = () => {
        els.forEach(self => {
            handleItems(self);
        });
    };

    const toPercent = (value) => {
        const number = parseFloat(value);
        return Number.isFinite(number) ? Math.min(Math.max(number, 0), 100) : 100;
    };

    const handleSizes = (item) => {
        return [...item.querySelectorAll('.wsb-bar-before, .wsb-bar-after')]
            .map(bar => {
                const size = toPercent(bar.dataset.wsbSize);
                bar.style.width = `${size}%`;
                bar.hidden = size === 0;
                return { bar, size };
            })
            .filter(({ size }) => size > 0);
    };

    const handleEnter = (batch) => {
        batch.forEach((item, i) => {
            const delay = i * ITEM.stagger;

            gsap.to(item, { y: 0, autoAlpha: 1, duration: ITEM.duration, ease: ITEM.ease, delay });

            item.wsbBars.forEach(({ bar, size }, j) => {
                gsap.fromTo(bar, { width: '0%' }, {
                    width: `${size}%`,
                    duration: BAR.duration,
                    ease: BAR.ease,
                    delay: delay + BAR.delay + j * BAR.offset
                });
            });
        });
    };

    const handleItems = (self) => {
        const items = [...self.querySelectorAll('.wsb-item')];
        const still = window.__reduceMotion?.matches || self.getBoundingClientRect().bottom <= 0;

        items.forEach(item => { item.wsbBars = handleSizes(item); });
        if (still || !items.length) return;

        baunfire.ctx.add(() => {
            gsap.set(items, { y: ITEM.y, autoAlpha: 0 });
            items.forEach(item => gsap.set(item.wsbBars.map(({ bar }) => bar), { width: '0%' }));

            triggers.push(...ScrollTrigger.batch(items, {
                start: ITEM.start,
                once: true,
                onEnter: (batch) => baunfire.ctx.add(() => handleEnter(batch))
            }));
        });
    };

    script();

    return () => triggers.forEach(trigger => trigger.kill());
});
