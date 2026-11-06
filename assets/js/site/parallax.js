import baunfire from '../app/baunfire.js';

const DISABLE = { mobile: 'isMobile', mobileLandscape: 'isMobileLandscape', tablet: 'isTablet' };

export const Parallax = {
    selector: '[data-parallax="trigger"]',

    mount(els) {
        const mm = gsap.matchMedia();

        mm.add({
            isMobile: '(max-width: 478px)',
            isMobileLandscape: '(max-width: 767px)',
            isTablet: '(max-width: 991px)',
            isDesktop: '(min-width: 992px)',
            reduce: '(prefers-reduced-motion: reduce)',
        }, ({ conditions }) => {
            if (conditions.reduce) return;

            els.forEach((trigger) => {
                if (conditions[DISABLE[trigger.dataset.parallaxDisable]]) return;

                const { parallaxDirection, parallaxScrub, parallaxStart, parallaxEnd, parallaxScrollStart, parallaxScrollEnd } = trigger.dataset;
                const target = trigger.querySelector('[data-parallax="target"]') || trigger;
                const prop = parallaxDirection === 'horizontal' ? 'xPercent' : 'yPercent';
                const number = (value, fallback) => (value === undefined || value === '' ? fallback : parseFloat(value));

                gsap.fromTo(target, { [prop]: number(parallaxStart, 20) }, {
                    [prop]: number(parallaxEnd, -20),
                    ease: 'none',
                    scrollTrigger: {
                        trigger,
                        start: `clamp(${parallaxScrollStart || 'top bottom'})`,
                        end: `clamp(${parallaxScrollEnd || 'bottom top'})`,
                        scrub: parallaxScrub ? parseFloat(parallaxScrub) : true,
                    },
                });
            });
        });

        return () => mm.revert();
    },
};

baunfire.Parallax = Parallax;

export default Parallax;
