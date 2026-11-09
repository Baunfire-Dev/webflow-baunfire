import { defineBlock } from '../app/baunfire.js';
import { ellipseDraw } from '../helpers/ellipse.js';

export default defineBlock('section.footer-cta', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 66 };
    const DRAW = ellipseDraw(ELLIPSE.start);
    const ctx = baunfire.ctx;
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleEllipse(self);
        });
    };

    const handleEllipse = (self) => {
        const path = self.querySelector('.fcta-ellipse-path');
        if (!path) return;

        if (window.__reduceMotion?.matches || self.getBoundingClientRect().bottom <= 0) {
            gsap.set(path, { drawSVG: DRAW.to });
            return;
        }

        gsap.set(path, { drawSVG: DRAW.from });

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            ctx.add(() => gsap.to(path, { drawSVG: DRAW.to, duration: ELLIPSE.duration, ease: ELLIPSE.ease }));
        }, { rootMargin: `0px 0px -${100 - ELLIPSE.at}% 0px` });

        observer.observe(self);
        cleanups.push(() => observer.disconnect());
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
