import { defineBlock } from '../app/baunfire.js';
import { drawOnView } from '../helpers/ellipse.js';

export default defineBlock('section.content-careers', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 66 };
    const cleanups = [];

    const FADE = 700;

    const handleHoverFade = (self) => {
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        let inside = false;
        let timer;
        const set = (on) => self.toggleAttribute('data-ccr-fade', on);
        const later = (on) => { clearTimeout(timer); timer = setTimeout(() => set(on), FADE); };
        const onEnter = () => { inside = true; clearTimeout(timer); set(true); };
        const onLeave = () => { inside = false; later(false); };
        const onScroll = () => { set(false); if (inside) later(true); else clearTimeout(timer); };

        self.addEventListener('pointerenter', onEnter);
        self.addEventListener('pointerleave', onLeave);
        window.addEventListener('scroll', onScroll, { passive: true });

        cleanups.push(() => {
            clearTimeout(timer);
            self.removeEventListener('pointerenter', onEnter);
            self.removeEventListener('pointerleave', onLeave);
            window.removeEventListener('scroll', onScroll);
            set(false);
        });
    };

    els.forEach(self => {
        const path = self.querySelector('.ccr-ellipse-path');
        if (path) cleanups.push(drawOnView(self, path, ELLIPSE, baunfire.ctx));
        handleHoverFade(self);
    });

    return () => cleanups.forEach(cleanup => cleanup());
});
