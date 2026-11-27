const FINSWEET = 'https://cdn.jsdelivr.net/npm/@finsweet/attributes@2/attributes.js';
const LOADED = { distance: '4rem', duration: 1.5, stagger: 0.1, ease: 'expo.out', start: 85 };

export const loadFinsweetList = () => {
    const fs = window.FinsweetAttributes;

    if (fs?.modules?.list) {
        fs.modules.list.restart?.();
        return () => fs.modules.list.destroy?.();
    }

    if (!document.querySelector('script[data-finsweet-list]')) {
        const tag = Object.assign(document.createElement('script'), { type: 'module', async: true, src: FINSWEET });
        tag.setAttribute('fs-list', '');
        tag.setAttribute('data-finsweet-list', '');
        document.head.append(tag);
    }

    return () => window.FinsweetAttributes?.modules?.list?.destroy?.();
};

export const revealLoaded = (list, ctx, onAdd) => {
    const seen = new WeakSet([...list.children]);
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
            onAdd?.(el);
            if (still) return;
            gsap.set(el, { y: LOADED.distance, autoAlpha: 0 });
            reveal.observe(el);
        });
    });

    added.observe(list, { childList: true });

    return () => {
        added.disconnect();
        reveal.disconnect();
    };
};
