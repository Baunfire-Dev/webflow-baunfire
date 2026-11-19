import baunfire from '../app/baunfire.js';
import { ellipseDraw } from './ellipse.js';

const SECONDS = 5;
const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', delay: 0.2 };
const FADE = { duration: 0.6, ease: 'power2.out' };
const ITEMS = { y: '2em', duration: 1.5, stagger: 0.1, ease: 'expo.out', delay: 0.2 };

export const showFormSuccess = (panel) => {
    const main = panel.closest('[data-barba="container"]') || panel.closest('main');
    const seconds = parseFloat(panel.dataset.seconds) || SECONDS;
    const link = panel.querySelector('.g-success-button');
    const fill = panel.querySelector('.g-success-fill');
    const path = panel.querySelector('.g-success-ellipse-path');
    const items = panel.querySelectorAll('.g-success-brand > *, .g-success-text, .g-success-button');
    const reduce = window.__reduceMotion?.matches;
    const tweens = [];
    const focus = () => link?.focus({ preventScroll: true });

    const go = () => {
        if (link?.getAttribute('href')) link.click();
        else window.location.assign('/');
    };

    if (!main) return () => {};

    main.prepend(panel);
    main.setAttribute('data-form-sent', '');
    panel.setAttribute('data-active', '');

    if (baunfire.lenis) baunfire.lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    window.ScrollTrigger?.refresh();
    baunfire.Theme?.apply(panel);

    if (path) {
        const draw = ellipseDraw(ELLIPSE.start);
        tweens.push(reduce
            ? gsap.set(path, { drawSVG: draw.to })
            : gsap.fromTo(path, { drawSVG: draw.from }, { drawSVG: draw.to, duration: ELLIPSE.duration, ease: ELLIPSE.ease, delay: ELLIPSE.delay }));
    }

    if (reduce) {
        focus();
    } else {
        tweens.push(gsap.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, ...FADE, onComplete: focus }));
        tweens.push(gsap.from(items, { autoAlpha: 0, ...ITEMS }));
    }

    tweens.push(gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: seconds, ease: 'none', onComplete: go }));

    return () => {
        tweens.forEach(tween => tween.kill());
        main.removeAttribute('data-form-sent');
        panel.remove();
    };
};
