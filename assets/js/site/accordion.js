import baunfire from '../app/baunfire.js';

const KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

let uid = 0;

export const Accordion = {
    selector: '[data-accordion]',

    mount(els) {
        const controller = new AbortController();
        const { signal } = controller;

        const script = () => {
            els.forEach(self => handleRoot(self));
        };

        const handleRoot = (self) => {
            const query = self.dataset.accordionQuery;
            if (!query) return handleAccordion(self, signal);

            const media = window.matchMedia(query);
            let stop = null;

            const update = () => {
                stop?.();
                stop = media.matches ? handleAccordion(self) : null;
            };

            update();
            media.addEventListener('change', update, { signal });
            signal.addEventListener('abort', () => stop?.());
        };

        const handleAccordion = (self, parent) => {
            const local = new AbortController();
            const opts = { signal: local.signal };
            parent?.addEventListener('abort', () => local.abort());

            const single = self.dataset.accordion === 'single';
            const closable = self.hasAttribute('data-accordion-closable');
            const locked = single && !closable;
            const items = [...self.querySelectorAll('[data-accordion-item]')]
                .filter(item => item.closest('[data-accordion]') === self)
                .map(setupItem)
                .filter(Boolean);

            if (!items.length) return null;

            const opened = items.filter(item => item.el.dataset.accordionOpen === 'true');
            const start = locked ? [opened[0] || items[0]] : single ? opened.slice(0, 1) : opened;

            items.forEach(item => setState(item, start.includes(item), locked));
            const frame = requestAnimationFrame(() => self.toggleAttribute('data-accordion-ready', true));

            items.forEach(item => {
                item.toggle.addEventListener('click', () => {
                    const open = item.el.dataset.accordionStatus !== 'open';
                    if (locked && !open) return;
                    if (single && open) items.forEach(other => other !== item && setState(other, false, locked));
                    setState(item, open, locked);
                }, opts);

                item.toggle.addEventListener('keydown', (e) => handleKeys(e, items, item), opts);
            });

            return () => {
                local.abort();
                cancelAnimationFrame(frame);
                self.removeAttribute('data-accordion-ready');
                items.forEach(resetItem);
            };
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

        const resetItem = ({ el, toggle, panel }) => {
            delete el.dataset.accordionStatus;
            ['aria-controls', 'aria-expanded', 'aria-disabled'].forEach(name => toggle.removeAttribute(name));
            ['role', 'aria-labelledby'].forEach(name => panel.removeAttribute(name));
            panel.inert = false;
        };

        const setState = (item, open, locked) => {
            item.el.dataset.accordionStatus = open ? 'open' : 'closed';
            item.toggle.setAttribute('aria-expanded', String(open));
            if (locked && open) item.toggle.setAttribute('aria-disabled', 'true');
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
