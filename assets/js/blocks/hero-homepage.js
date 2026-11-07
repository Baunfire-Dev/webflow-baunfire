import { defineBlock } from '../app/baunfire.js';
import { setupReel } from '../helpers/reel.js';

export default defineBlock('section.hero-homepage', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', offset: 1 };
    const REEL = { distance: '4rem', duration: 1.5, ease: 'expo.out', offset: 0.4325 };
    const FALLBACK = 4000;
    const HIDDEN = 'opacity,visibility,transform';

    const DRAW = {
        from: `${ELLIPSE.start}% ${ELLIPSE.start}%`,
        to: `${ELLIPSE.start + 30}% ${ELLIPSE.start + 130}%`
    };

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleReel(self);
            handleIntro(self);
        });
    };

    const handleReel = (self) => {
        const reel = self.querySelector('[data-reel]');
        if (!reel) return;

        cleanups.push(setupReel(reel, baunfire));
    };

    const handleIntro = (self) => {
        const path = self.querySelector('.hh-ellipse-path');
        const reel = self.querySelector('[data-reel]');

        if (window.__reduceMotion?.matches) {
            if (path) gsap.set(path, { drawSVG: DRAW.to });
            return;
        }

        if (self.getBoundingClientRect().bottom <= 0) {
            showAll(path, reel);
            return;
        }

        if (path) gsap.set(path, { drawSVG: DRAW.from });
        if (reel) gsap.set(reel, { y: REEL.distance, autoAlpha: 0 });

        const timer = setTimeout(() => showAll(path, reel), FALLBACK);

        const onIntro = ({ detail }) => {
            if (detail.container && !detail.container.contains(self)) return;

            clearTimeout(timer);
            addToIntro(detail.tl, path, reel);
        };

        document.addEventListener('baunfire:intro', onIntro);

        cleanups.push(() => {
            clearTimeout(timer);
            document.removeEventListener('baunfire:intro', onIntro);
        });
    };

    const addToIntro = (tl, path, reel) => {
        const at = (offset) => Math.max(0, tl.labels.afterHeading - offset);

        if (path) {
            tl.to(path, {
                drawSVG: DRAW.to,
                duration: ELLIPSE.duration,
                ease: ELLIPSE.ease
            }, at(ELLIPSE.offset));
        }

        if (reel) {
            tl.to(reel, {
                y: 0,
                autoAlpha: 1,
                duration: REEL.duration,
                ease: REEL.ease,
                clearProps: HIDDEN
            }, at(REEL.offset));
        }
    };

    const showAll = (path, reel) => {
        if (path) gsap.set(path, { drawSVG: DRAW.to });
        if (reel) gsap.set(reel, { clearProps: HIDDEN });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
