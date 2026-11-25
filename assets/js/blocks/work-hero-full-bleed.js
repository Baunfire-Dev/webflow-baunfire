import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.work-hero-full-bleed', (els) => {
    const PARALLAX = { enabled: false, y: 50, dark: 0.5, ease: 'parallax', start: 'clamp(top top)', end: 'clamp(bottom top)' };
    const SIZES = '100vw';

    const mm = gsap.matchMedia();

    const script = () => {
        els.forEach(self => {
            handleSizes(self);
            if (PARALLAX.enabled) handleParallax(self);
        });
    };

    const handleSizes = (self) => {
        self.querySelectorAll('.whfb-media img[srcset]').forEach(img => {
            img.sizes = SIZES;
        });
    };

    const handleParallax = (self) => {
        const media = self.querySelector('.whfb-media');
        const inner = self.querySelector('.whfb-media-inner');
        const dark = self.querySelector('.whfb-dark');
        if (!media || !inner) return;

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: media,
                    start: PARALLAX.start,
                    end: PARALLAX.end,
                    scrub: true
                }
            });

            tl.to(inner, { yPercent: PARALLAX.y, ease: PARALLAX.ease });
            if (dark) tl.to(dark, { opacity: PARALLAX.dark, ease: PARALLAX.ease }, '<');
        });
    };

    script();

    return () => mm.revert();
});
