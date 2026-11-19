import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-media-parallax', (els) => {
    const PARALLAX = {
        query: '(min-width: 992px) and (prefers-reduced-motion: no-preference)',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        ease: 'none',
        items: {
            first: { from: -10, to: 14 },
            second: { from: 0, to: -100 },
            third: { from: 20, to: -10 },
        },
    };

    const SIZES = {
        pattern: '(min-width: 90rem) 1062px, 74vw',
        first: '(min-width: 90rem) 893px, 62vw',
        second: '(min-width: 90rem) 375px, 26vw',
        third: '(min-width: 90rem) 840px, 58vw',
    };

    const mm = gsap.matchMedia();

    const script = () => {
        els.forEach(self => {
            handleSizes(self);
            handleParallax(self);
        });
    };

    const getKey = (item) => Object.keys(PARALLAX.items).find(key => item.classList.contains(`is-${key}`));

    const handleSizes = (self) => {
        self.querySelectorAll('.wmp-pattern[srcset]').forEach(img => {
            img.sizes = SIZES.pattern;
        });

        self.querySelectorAll('.wmp-item').forEach(item => {
            const img = item.querySelector('.wmp-image[srcset]');
            const key = getKey(item);
            if (img && SIZES[key]) img.sizes = SIZES[key];
        });
    };

    const handleParallax = (self) => {
        const stage = self.querySelector('.wmp-stage');
        if (!stage) return;

        const frames = [...stage.querySelectorAll('.wmp-item')]
            .map(item => ({ frame: item.querySelector('.wmp-frame'), range: PARALLAX.items[getKey(item)] }))
            .filter(({ frame, range }) => frame && range);

        if (!frames.length) return;

        mm.add(PARALLAX.query, () => {
            frames.forEach(({ frame, range }) => {
                gsap.fromTo(frame, { yPercent: range.from }, {
                    yPercent: range.to,
                    ease: PARALLAX.ease,
                    scrollTrigger: {
                        trigger: stage,
                        start: `clamp(${PARALLAX.start})`,
                        end: `clamp(${PARALLAX.end})`,
                        scrub: PARALLAX.scrub,
                    },
                });
            });
        });
    };

    script();

    return () => mm.revert();
});
