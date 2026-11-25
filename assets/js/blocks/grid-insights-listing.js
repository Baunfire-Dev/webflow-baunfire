import { defineBlock } from '../app/baunfire.js';
import { introUnderHero } from '../helpers/under-hero.js';

const FINSWEET = 'https://cdn.jsdelivr.net/npm/@finsweet/attributes@2/attributes.js';
const LOADED = { distance: '4rem', duration: 1.5, stagger: 0.1, ease: 'expo.out', start: 85 };
const SIZES = {
    card: '(max-width: 767px) calc(100vw - 2.5rem), 29vw',
    wide: '(max-width: 767px) 1px, 112vw',
};

export default defineBlock('section.grid-insights-listing', (els, baunfire) => {
    const ctx = baunfire.ctx;
    const seen = new WeakSet();
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            introUnderHero(self, '.gil-item', 3);
            handleLoaded(self);
        });
        handleFinsweet();
    };

    const handleLoaded = (self) => {
        const list = self.querySelector('.gil-list');
        if (!list) return;

        [...list.children].forEach(item => seen.add(item));
        handleSizes(list);
        const still = window.__reduceMotion?.matches;

        const reveal = new IntersectionObserver((entries) => {
            const hits = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
            hits.forEach(el => reveal.unobserve(el));
            if (!hits.length) return;

            ctx.add(() => gsap.to(hits, {
                y: 0, autoAlpha: 1, duration: LOADED.duration, stagger: LOADED.stagger, ease: LOADED.ease, clearProps: 'opacity,visibility,transform',
            }));
        }, { rootMargin: `0px 0px -${100 - LOADED.start}% 0px` });

        const added = new MutationObserver((records) => {
            const fresh = records.flatMap(record => [...record.addedNodes]).filter(node => node instanceof Element && !seen.has(node));
            fresh.forEach(el => {
                seen.add(el);
                handleSizes(el);
                if (still) return;
                gsap.set(el, { y: LOADED.distance, autoAlpha: 0 });
                reveal.observe(el);
            });
        });

        added.observe(list, { childList: true });
        cleanups.push(() => {
            added.disconnect();
            reveal.disconnect();
        });
    };

    const handleSizes = (root) => {
        root.querySelectorAll('img.gil-image[srcset]').forEach(img => {
            img.sizes = SIZES.card;
        });
        root.querySelectorAll('img.gil-image-wide[srcset]').forEach(img => {
            img.sizes = SIZES.wide;
        });
    };

    const handleFinsweet = () => {
        const fs = window.FinsweetAttributes;

        if (fs?.modules?.list) {
            fs.modules.list.restart?.();
            cleanups.push(() => fs.modules.list.destroy?.());
            return;
        }

        if (document.querySelector('script[data-finsweet-list]')) return;

        const tag = Object.assign(document.createElement('script'), { type: 'module', async: true, src: FINSWEET });
        tag.setAttribute('fs-list', '');
        tag.setAttribute('data-finsweet-list', '');
        document.head.append(tag);
        cleanups.push(() => window.FinsweetAttributes?.modules?.list?.destroy?.());
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
