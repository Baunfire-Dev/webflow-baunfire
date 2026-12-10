import { defineBlock } from '../app/baunfire.js';
import { setupReel } from '../helpers/reel.js';
import { ellipseDraw } from '../helpers/ellipse.js';
import { onIntro, introAt } from '../helpers/intro.js';

export default defineBlock('section.hero-homepage', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', offset: 1 };
    const REEL = { distance: '4rem', from: 0.01, duration: 1.5, ease: 'expo.out', offset: 0.4325 };
    const CURSOR = { variant: 'play', text: 'Play' };
    const SCALE = { max: 1.1, grow: 0.1, media: '(min-width: 992px)' };
    const HIDDEN = 'opacity,visibility,transform';

    const DRAW = ellipseDraw(ELLIPSE.start);

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleReel(self);
            handleScale(self);
            handleIntro(self);
        });
    };

    const handleReel = (self) => {
        const reel = self.querySelector('[data-reel]');
        if (!reel) return;

        const trigger = reel.querySelector('.reel-trigger');
        if (trigger) {
            trigger.dataset.cursorVariant = CURSOR.variant;
            trigger.dataset.cursorText = CURSOR.text;
        }

        cleanups.push(setupReel(reel, baunfire));
    };

    const handleScale = (self) => {
        const reel = self.querySelector('[data-reel]');
        const trigger = reel?.querySelector('.reel-trigger');
        if (!trigger) return;

        const media = window.matchMedia(SCALE.media);
        const header = document.querySelector('.g-header');
        let frame = 0;

        const render = () => {
            frame = 0;

            if (!media.matches || window.__reduceMotion?.matches) {
                reel.style.removeProperty('--reel-scale');
                return;
            }

            const half = window.innerHeight / 2;
            const offset = reel.getBoundingClientRect().top - (header?.offsetHeight || 0);
            const max = Math.min(SCALE.max, document.body.offsetWidth / trigger.clientWidth);
            const grown = 1 + (half - offset) / half * SCALE.grow;
            const scale = offset >= half ? 1 : offset <= 0 ? max : Math.min(grown, max);

            reel.style.setProperty('--reel-scale', scale);
        };

        const update = () => {
            if (!frame) frame = requestAnimationFrame(render);
        };

        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        media.addEventListener('change', update);
        render();

        cleanups.push(() => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            media.removeEventListener('change', update);
            reel.style.removeProperty('--reel-scale');
        });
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
        if (reel) gsap.set(reel, { y: REEL.distance, autoAlpha: REEL.from });

        cleanups.push(onIntro(self, {
            add: (tl) => addToIntro(tl, path, reel),
            show: () => showAll(path, reel)
        }));
    };

    const addToIntro = (tl, path, reel) => {
        if (path) {
            tl.to(path, {
                drawSVG: DRAW.to,
                duration: ELLIPSE.duration,
                ease: ELLIPSE.ease
            }, introAt(tl, ELLIPSE.offset));
        }

        if (reel) {
            tl.to(reel, {
                y: 0,
                autoAlpha: 1,
                duration: REEL.duration,
                ease: REEL.ease,
                clearProps: HIDDEN
            }, introAt(tl, REEL.offset));
        }
    };

    const showAll = (path, reel) => {
        if (path) gsap.set(path, { drawSVG: DRAW.to });
        if (reel) gsap.set(reel, { clearProps: HIDDEN });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
