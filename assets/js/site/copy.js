import baunfire from '../app/baunfire.js';

const RESET = 2000;
const CHECK = '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1.75 6.25 4.75 9.25 10.25 2.75" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const Copy = {
    selector: '[data-copy]',

    mount(els) {
        const controller = new AbortController();
        const { signal } = controller;
        const timers = new Map();
        const tips = [];

        const script = () => {
            els.forEach(self => handleCopy(self));
        };

        const handleCopy = (self) => {
            const link = self.matches('a[href]') ? self : self.querySelector('a[href]');
            const text = self.dataset.copy?.trim() || toText(link);
            if (!link || !text) return;

            const label = self.hasAttribute('data-copy-tip') ? createTip(self) : null;

            link.addEventListener('click', (e) => {
                if (!navigator.clipboard?.writeText) return;
                e.preventDefault();

                navigator.clipboard.writeText(text)
                    .then(() => {
                        if (label) label.textContent = self.dataset.copyTip.trim() || 'Copied';
                        setStatus(self);
                    })
                    .catch(() => window.location.assign(link.href));
            }, { signal });
        };

        const createTip = (self) => {
            const tip = document.createElement('span');
            const label = document.createElement('span');

            tip.className = 'g-copy-bubble';
            tip.setAttribute('role', 'status');
            tip.innerHTML = CHECK;
            tip.append(label);
            self.append(tip);
            tips.push(tip);

            return label;
        };

        const setStatus = (self) => {
            clearTimeout(timers.get(self));
            self.dataset.copyStatus = 'true';
            timers.set(self, setTimeout(() => {
                self.dataset.copyStatus = 'false';
            }, RESET));
        };

        const toText = (link) => {
            const href = link?.getAttribute('href')?.trim() || '';
            if (!href || href === '#') return '';
            if (!/^(mailto|tel):/i.test(href)) return link.href;

            return decodeURIComponent(href.replace(/^(mailto|tel):/i, '').split('?')[0]).trim();
        };

        script();

        return () => {
            controller.abort();
            timers.forEach(timer => clearTimeout(timer));
            tips.forEach(tip => tip.remove());
        };
    },
};

baunfire.Copy = Copy;

export default Copy;
