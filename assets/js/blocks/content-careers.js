import { defineBlock } from '../app/baunfire.js';
import { drawOnView } from '../helpers/ellipse.js';

export default defineBlock('section.content-careers', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 66 };
    const THEME_FADE = 800;
    const cleanups = [];

    const handleThemeFade = (self) => {
        let timer;
        const end = () => self.removeAttribute('data-ccr-theming');
        const observer = new MutationObserver(() => {
            self.setAttribute('data-ccr-theming', '');
            clearTimeout(timer);
            timer = setTimeout(end, THEME_FADE);
        });

        observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme-nav'] });

        cleanups.push(() => {
            observer.disconnect();
            clearTimeout(timer);
            end();
        });
    };

    els.forEach(self => {
        const path = self.querySelector('.ccr-ellipse-path');
        if (path) cleanups.push(drawOnView(self, path, ELLIPSE, baunfire.ctx));
        handleThemeFade(self);
    });

    return () => cleanups.forEach(cleanup => cleanup());
});
