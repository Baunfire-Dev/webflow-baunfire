import { defineBlock } from '../app/baunfire.js';
import { reserveRatio } from '../helpers/ratio.js';

export default defineBlock('section.work-full-bleed-media', (els) => {
    const PARALLAX = { enabled: false, y: 50, ease: 'parallax', start: 'clamp(top top)', end: 'clamp(bottom top)' };

    const mm = gsap.matchMedia();
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            cleanups.push(reserveRatio(self.querySelectorAll('.wfbm-image')));
            handleParallax(self);
        });
    };

    const handleParallax = (self) => {
        const frame = self.querySelector('.work-full-bleed-media-inner');
        const media = self.querySelector('.wfbm-media');
        if (!PARALLAX.enabled || !frame || !media) return;

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.to(media, {
                yPercent: PARALLAX.y,
                ease: PARALLAX.ease,
                scrollTrigger: {
                    trigger: frame,
                    start: PARALLAX.start,
                    end: PARALLAX.end,
                    scrub: true
                }
            });
        });
    };

    script();

    return () => {
        cleanups.forEach(fn => fn());
        mm.revert();
    };
});
