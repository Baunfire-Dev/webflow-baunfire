import baunfire from '../app/baunfire.js';

const RESET = 2000;

export const Copy = {
    selector: '[data-copy]',

    mount(els) {
        const controller = new AbortController();
        const { signal } = controller;
        const timers = new Map();

        const script = () => {
            els.forEach(self => handleCopy(self));
        };

        const handleCopy = (self) => {
            const link = self.querySelector('a[href]');
            const text = self.dataset.copy?.trim() || toText(link?.getAttribute('href'));
            if (!link || !text) return;

            link.addEventListener('click', (e) => {
                if (!navigator.clipboard?.writeText) return;
                e.preventDefault();

                navigator.clipboard.writeText(text)
                    .then(() => setStatus(self))
                    .catch(() => window.location.assign(link.href));
            }, { signal });
        };

        const setStatus = (self) => {
            clearTimeout(timers.get(self));
            self.dataset.copyStatus = 'true';
            timers.set(self, setTimeout(() => {
                self.dataset.copyStatus = 'false';
            }, RESET));
        };

        const toText = (href = '') => decodeURIComponent(href.replace(/^(mailto|tel):/i, '').split('?')[0]).trim();

        script();

        return () => {
            controller.abort();
            timers.forEach(timer => clearTimeout(timer));
        };
    },
};

baunfire.Copy = Copy;

export default Copy;
