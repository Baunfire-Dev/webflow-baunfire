import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-stats-bars', (els, baunfire) => {
    const BAR = { start: 'top 75%', duration: 1.4, ease: 'signature', delay: 0.2, stagger: 0.2, offset: 0.15 };
    const triggers = [];

    const script = () => {
        els.forEach(self => {
            handleBars(self);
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

    const handleEnter = (items) => {
        items.forEach((bars, i) => {
            bars.forEach(({ bar, size }, j) => {
                gsap.fromTo(bar, { width: '0%' }, {
                    width: `${size}%`,
                    duration: BAR.duration,
                    ease: BAR.ease,
                    delay: BAR.delay + i * BAR.stagger + j * BAR.offset
                });
            });
        });
    };

    const handleBars = (self) => {
        const content = self.querySelector('.wsb-content') || self;
        const items = [...self.querySelectorAll('.wsb-item')].map(handleSizes);
        const still = window.__reduceMotion?.matches || self.getBoundingClientRect().bottom <= 0;

        if (still || !items.length) return;

        baunfire.ctx.add(() => {
            items.forEach(bars => gsap.set(bars.map(({ bar }) => bar), { width: '0%' }));

            triggers.push(ScrollTrigger.create({
                trigger: content,
                start: BAR.start,
                once: true,
                onEnter: () => baunfire.ctx.add(() => handleEnter(items))
            }));
        });
    };

    script();

    return () => triggers.forEach(trigger => trigger.kill());
});
