import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.accordion-with-media', (els, baunfire) => {
    const controller = new AbortController();
    const { signal } = controller;

    const script = () => {
        els.forEach(self => handleMedia(self));
    };

    const handleMedia = (self) => {
        const frame = self.querySelector('.awm-frame');
        if (!frame) return;

        const pairs = [...self.querySelectorAll('[data-accordion-item]')]
            .map(item => ({ item, media: item.querySelector('[data-accordion-media]') }))
            .filter(pair => pair.media);

        if (!pairs.length) return;

        pairs.forEach(({ media }) => frame.append(media));

        const show = (pair) => {
            pairs.forEach(other => {
                const on = other === pair;
                other.media.toggleAttribute('data-active', on);
                other.media.toggleAttribute('data-video-off', !on);
                other.media.setAttribute('aria-hidden', String(!on));
            });
            baunfire.Media?.refresh?.();
        };

        show(pairs.find(({ item }) => item.dataset.accordionOpen === 'true') || pairs[0]);
        requestAnimationFrame(() => frame.toggleAttribute('data-ready', true));

        self.addEventListener('accordion:toggle', (e) => {
            if (!e.detail.open) return;
            const pair = pairs.find(({ item }) => item === e.target);
            if (pair) show(pair);
        }, { signal });
    };

    script();

    return () => controller.abort();
});
