import { defineBlock } from '../app/baunfire.js';
import { ellipseDraw } from '../helpers/ellipse.js';
import { onIntro, introAt } from '../helpers/intro.js';
import { fitIndent } from '../helpers/indent.js';

export default defineBlock('section.secondary-hero', (els) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', offset: 1 };
    const INDENT = 3.6;

    const DRAW = ellipseDraw(ELLIPSE.start);

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleEllipse(self);
            const heading = self.querySelector('.sh-heading');
            heading?.querySelectorAll('br').forEach(br => br.after(' '));
            cleanups.push(fitIndent(heading, { max: parseFloat(heading?.dataset.indent) || INDENT }));
        });
    };

    const handleEllipse = (self) => {
        const path = self.querySelector('.sh-ellipse-path');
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

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
