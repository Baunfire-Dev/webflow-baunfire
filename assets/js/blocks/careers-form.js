import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.careers-form', (els) => {
    const HUBSPOT = { src: (region, portalId) => `https://js-${region}.hsforms.net/forms/embed/developer/${portalId}.js` };
    const ARROW = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M15.776 7.43957L10.8104 2.25029C10.527 1.97969 9.93107 1.88273 9.6078 2.19276C9.28558 2.49213 9.28558 3.0717 9.6078 3.38171L13.2545 7.17866H0.830843C0.371777 7.17866 0 7.54622 0 8.00008C0 8.45394 0.371777 8.82149 0.830843 8.82149H13.2545L9.60894 12.6196C9.28674 12.9189 9.26735 13.5283 9.60894 13.8085C9.93116 14.0695 10.5185 14.0791 10.8115 13.7414L15.776 8.56169C15.9915 8.34861 16.1478 7.79782 15.776 7.44092V7.43957Z"/></svg>`;
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            self.querySelectorAll('.crf-form').forEach(handleForm);
        });
    };

    const handleForm = (self) => {
        const embed = self.querySelector('.hs-form-html[data-portal-id]');
        const actions = self.querySelector('.crf-actions');
        if (!embed) return;

        const region = embed.dataset.region?.trim() || 'na1';
        const portalId = embed.dataset.portalId?.trim();
        if (!portalId || !embed.dataset.formId?.trim()) return;

        const button = createButton();
        const label = button.querySelector('.g-btn-text');
        let source = null;

        const syncBusy = () => {
            const busy = source?.getAttribute('aria-busy') === 'true';
            button.disabled = busy || Boolean(source?.disabled);
            button.setAttribute('aria-busy', String(busy));
        };

        const sourceObserver = new MutationObserver(syncBusy);

        const sync = () => {
            const form = embed.querySelector('form.hsfc-Form');
            const next = form?.querySelector('.hsfc-Button[type="submit"]') || null;

            self.toggleAttribute('data-hubspot-ready', Boolean(next));
            if (next?.textContent.trim()) label.textContent = next.textContent.trim();

            if (next !== source) {
                sourceObserver.disconnect();
                source = next;
                if (source) sourceObserver.observe(source, { attributes: true, attributeFilter: ['aria-busy', 'disabled'] });
            }

            syncBusy();
        };

        const observer = new MutationObserver(sync);
        observer.observe(embed, { childList: true, subtree: true });

        button.addEventListener('click', () => source?.click());
        actions?.replaceChildren(button);
        sync();
        loadHubspot(HUBSPOT.src(region, portalId));

        cleanups.push(() => {
            observer.disconnect();
            sourceObserver.disconnect();
            button.remove();
        });
    };

    const createButton = () => {
        const tpl = document.createElement('template');
        tpl.innerHTML = `
            <button type="button" class="g-btn crf-submit">
                <span class="g-btn-icon is-lead" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
                <span class="g-btn-text">Send</span>
                <span class="g-btn-icon" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
            </button>
        `;
        return tpl.content.firstElementChild;
    };

    const loadHubspot = (src) => {
        window.__hubspotScripts ||= new Set();
        if (window.__hubspotScripts.has(src)) return;
        window.__hubspotScripts.add(src);

        const tag = Object.assign(document.createElement('script'), { src, defer: true });
        tag.addEventListener('error', () => {
            window.__hubspotScripts.delete(src);
            tag.remove();
        });
        document.head.append(tag);
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
