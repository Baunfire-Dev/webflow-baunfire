import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.careers-form', (els) => {
    const HUBSPOT = { src: (region, portalId) => `https://js-${region}.hsforms.net/forms/embed/${portalId}.js` };

    const script = () => {
        els.forEach(self => {
            self.querySelectorAll('.hs-form-frame[data-portal-id]').forEach(handleForm);
        });
    };

    const handleForm = (el) => {
        const region = el.dataset.region?.trim() || 'na1';
        const portalId = el.dataset.portalId?.trim();
        if (!portalId || !el.dataset.formId?.trim()) return;
        loadHubspot(HUBSPOT.src(region, portalId));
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
});
