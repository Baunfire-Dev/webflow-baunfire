import { defineBlock } from '../app/baunfire.js';

const FINSWEET = 'https://cdn.jsdelivr.net/npm/@finsweet/attributes@2/attributes.js';
const LOADED = { distance: '4rem', duration: 1.5, stagger: 0.1, ease: 'expo.out' };

export default defineBlock('section.grid-insights-listing', (els, baunfire) => {
    const ctx = baunfire.ctx;
    const seen = new WeakSet();
    let alive = true;

    const script = () => {
        els.forEach(self => {
            self.querySelectorAll('.gil-list > *').forEach(item => seen.add(item));
        });
        handleFinsweet();
    };

    const handleFinsweet = () => {
        const fs = (window.FinsweetAttributes = window.FinsweetAttributes || []);

        fs.push(['list', (lists) => {
            if (!alive) return;
            [].concat(lists || []).forEach(list => list.addHook?.('afterRender', (items) => {
                if (alive) handleLoaded(items);
                return items;
            }));
        }]);

        if (fs.modules?.list) {
            fs.modules.list.restart?.();
            return;
        }

        if (document.querySelector('script[data-finsweet-list]')) return;
        const tag = Object.assign(document.createElement('script'), { type: 'module', async: true, src: FINSWEET });
        tag.setAttribute('fs-list', '');
        tag.setAttribute('data-finsweet-list', '');
        document.head.append(tag);
    };

    const handleLoaded = (items) => {
        const fresh = [].concat(items || []).map(item => item.element || item).filter(el => el instanceof Element && !seen.has(el));
        fresh.forEach(el => seen.add(el));
        if (!fresh.length || window.__reduceMotion?.matches) return;

        ctx.add(() => gsap.fromTo(fresh, { y: LOADED.distance, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: LOADED.duration, stagger: LOADED.stagger, ease: LOADED.ease, clearProps: 'opacity,visibility,transform',
        }));
    };

    script();

    return () => {
        alive = false;
        window.FinsweetAttributes?.modules?.list?.destroy?.();
    };
});
