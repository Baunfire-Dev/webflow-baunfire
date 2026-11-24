import { defineBlock } from '../app/baunfire.js';
import { drawOnView } from '../helpers/ellipse.js';

export default defineBlock('section.not-found', (els, baunfire) => {
    const ELLIPSE = { start: -6, duration: 1.75, ease: 'signature', at: 100 };
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleEllipse(self);
            handleBack(self);
        });
    };

    const handleEllipse = (self) => {
        const path = self.querySelector('.nf-ellipse-path');
        if (path) cleanups.push(drawOnView(self, path, ELLIPSE, baunfire.ctx));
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
