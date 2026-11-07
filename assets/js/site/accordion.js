import baunfire from '../app/baunfire.js';

const KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

let uid = 0;

export const Accordion = {
    selector: '[data-accordion]',

    mount(els) {
        const controller = new AbortController();
        const { signal } = controller;

        const script = () => {
            els.forEach(self => handleAccordion(self));
        };

        const handleAccordion = (self) => {
            const single = self.dataset.accordion === 'single';
            const items = [...self.querySelectorAll('[data-accordion-item]')]
                .filter(item => item.closest('[data-accordion]') === self)
                .map(setupItem)
                .filter(Boolean);

            if (!items.length) return;

            const opened = items.filter(item => item.el.dataset.accordionOpen === 'true');
            const start = single ? [opened[0] || items[0]] : opened;

            items.forEach(item => setState(item, start.includes(item), single));
            requestAnimationFrame(() => self.toggleAttribute('data-accordion-ready', true));

            items.forEach(item => {
                item.toggle.addEventListener('click', () => {
                    const open = item.el.dataset.accordionStatus !== 'open';
                    if (single && !open) return;
                    if (single) items.forEach(other => other !== item && setState(other, false, single));
                    setState(item, open, single);
                }, { signal });

                item.toggle.addEventListener('keydown', (e) => handleKeys(e, items, item), { signal });
            });
        };

        const setupItem = (el) => {
            const toggle = el.querySelector('[data-accordion-toggle]');
            const panel = el.querySelector('[data-accordion-panel]');
            if (!toggle || !panel) return null;

            const id = ++uid;
            toggle.id ||= `accordion-toggle-${id}`;
            panel.id ||= `accordion-panel-${id}`;
            toggle.setAttribute('aria-controls', panel.id);
            panel.setAttribute('role', 'region');
            panel.setAttribute('aria-labelledby', toggle.id);

            return { el, toggle, panel };
        };

        const setState = (item, open, single) => {
            item.el.dataset.accordionStatus = open ? 'open' : 'closed';
            item.toggle.setAttribute('aria-expanded', String(open));
            if (single && open) item.toggle.setAttribute('aria-disabled', 'true');
            else item.toggle.removeAttribute('aria-disabled');
            item.panel.inert = !open;
            item.el.dispatchEvent(new CustomEvent('accordion:toggle', { bubbles: true, detail: { open } }));
        };

        const handleKeys = (e, items, item) => {
            if (!KEYS.includes(e.key)) return;
            e.preventDefault();

            const index = items.indexOf(item);
            const last = items.length - 1;
            const next = {
                ArrowDown: index === last ? 0 : index + 1,
                ArrowUp: index === 0 ? last : index - 1,
                Home: 0,
                End: last,
            }[e.key];

            items[next].toggle.focus();
        };

        script();

        return () => controller.abort();
    },
};

baunfire.Accordion = Accordion;

export default Accordion;
