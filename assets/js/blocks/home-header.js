import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.home-header', (els) => {
    const ELLIPSE = { from: '0% 0%', to: '30% 130%', duration: 1.75, ease: 'signature', offset: 1 };
    const REEL = { distance: '4em', duration: 1.5, ease: 'expo.out', offset: 0.4325 };
    const FALLBACK = 4000;
    const HIDDEN = 'opacity,visibility,transform';

    const setups = [...els].map((section) => {
        const path = section.querySelector('.hh-ellipse-path');
        const reel = section.querySelector('[data-reel]');

        if (window.__reduceMotion?.matches) {
            if (path) gsap.set(path, { drawSVG: ELLIPSE.to });
            return null;
        }

        if (path) gsap.set(path, { drawSVG: ELLIPSE.from });
        if (reel) gsap.set(reel, { y: REEL.distance, autoAlpha: 0 });

        const show = () => {
            if (path) gsap.set(path, { drawSVG: ELLIPSE.to });
            if (reel) gsap.set(reel, { clearProps: HIDDEN });
        };

        const timer = setTimeout(show, FALLBACK);

        const onIntro = ({ detail }) => {
            if (detail.container && !detail.container.contains(section)) return;
            clearTimeout(timer);

            const { tl } = detail;
            const at = (offset) => Math.max(0, tl.labels.afterHeading - offset);

            if (path) tl.to(path, { drawSVG: ELLIPSE.to, duration: ELLIPSE.duration, ease: ELLIPSE.ease }, at(ELLIPSE.offset));
            if (reel) tl.to(reel, { y: 0, autoAlpha: 1, duration: REEL.duration, ease: REEL.ease, clearProps: HIDDEN }, at(REEL.offset));
        };

        document.addEventListener('baunfire:intro', onIntro);

        return () => {
            clearTimeout(timer);
            document.removeEventListener('baunfire:intro', onIntro);
        };
    }).filter(Boolean);

    return () => setups.forEach((cleanup) => cleanup());
});
