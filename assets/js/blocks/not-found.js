import { defineBlock } from '../app/baunfire.js';
import { ellipseDraw } from '../helpers/ellipse.js';
import { onIntro, introAt } from '../helpers/intro.js';

export default defineBlock('section.not-found', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', offset: 1 };
    const DRAW = ellipseDraw(ELLIPSE.start);
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleEllipse(self);
            handleBack(self);
        });
    };

    const handleEllipse = (self) => {
        const path = self.querySelector('.nf-ellipse-path');
        if (!path) return;

        const show = () => gsap.set(path, { drawSVG: DRAW.to });

        if (window.__reduceMotion?.matches || self.getBoundingClientRect().bottom <= 0) {
            show();
            return;
        }

        gsap.set(path, { drawSVG: DRAW.from });

        cleanups.push(onIntro(self, {
            add: (tl) => tl.to(path, {
                drawSVG: DRAW.to,
                duration: ELLIPSE.duration,
                ease: ELLIPSE.ease
            }, introAt(tl, ELLIPSE.offset)),
            show
        }));
    };

    const handleBack = (self) => {
        const link = self.querySelector('.nf-cta a[href]');
        if (!link) return;

        const onClick = (e) => {
            e.preventDefault();

            if (canGoBack()) history.back();
            else if (baunfire.transitions && window.barba) barba.go(link.href);
            else window.location.assign(link.href);
        };

        link.setAttribute('data-barba-prevent', '');
        link.addEventListener('click', onClick);

        cleanups.push(() => link.removeEventListener('click', onClick));
    };

    const canGoBack = () => {
        if (window.barba?.history?.previous) return true;
        if (history.length < 2 || !document.referrer) return false;

        try {
            return new URL(document.referrer).origin === window.location.origin;
        } catch {
            return false;
        }
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
