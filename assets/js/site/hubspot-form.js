import baunfire from '../app/baunfire.js';
import { showFormSuccess } from '../helpers/form-success.js';

const HUBSPOT = { src: (region, portalId) => `https://js-${region}.hsforms.net/forms/embed/developer/${portalId}.js` };
const SUCCESS_EVENT = 'hs-form-event:on-submission:success';
const INVALID = { offset: -120, frames: 20, ease: 'signature', min: 1, max: 1.6, speed: 5000 };
const LIST = { gap: 24, duration: 0.8, ease: 'signature' };
const INVALID_FIELD = '.hsfc-RadioFieldGroup:has(> .hsfc-ErrorAlert), [aria-invalid="true"]:not([role="group"])';
const ARROW = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M15.776 7.43957L10.8104 2.25029C10.527 1.97969 9.93107 1.88273 9.6078 2.19276C9.28558 2.49213 9.28558 3.0717 9.6078 3.38171L13.2545 7.17866H0.830843C0.371777 7.17866 0 7.54622 0 8.00008C0 8.45394 0.371777 8.82149 0.830843 8.82149H13.2545L9.60894 12.6196C9.28674 12.9189 9.26735 13.5283 9.60894 13.8085C9.93116 14.0695 10.5185 14.0791 10.8115 13.7414L15.776 8.56169C15.9915 8.34861 16.1478 7.79782 15.776 7.44092V7.43957Z"/></svg>`;

export const HubspotForm = {
    selector: '.g-hs-form',

    mount(els) {
        const cleanups = [];
        const sources = new Set();
        const listSizes = new ResizeObserver((entries) => entries.forEach(({ target }) => markMore(target)));

        cleanups.push(() => listSizes.disconnect());

        const script = () => {
            els.forEach(self => handleForm(self));
            sources.forEach(loadHubspot);
        };

        const handleForm = (self) => {
            const embed = self.querySelector('.hs-form-html[data-portal-id]');
            const actions = self.querySelector('.g-hs-actions');
            if (!embed) return;

            const region = embed.dataset.region?.trim() || 'na1';
            const portalId = embed.dataset.portalId?.trim();
            if (!portalId || !embed.dataset.formId?.trim()) return;

            const button = createButton();
            const label = button.querySelector('.g-btn-text');
            const panel = self.querySelector('.g-form-success');
            let source = null;
            let submitted = false;
            let succeeded = false;

            const succeed = () => {
                if (succeeded) return;
                succeeded = true;
                if (panel) cleanups.push(showFormSuccess(panel));
            };

            const onSubmit = () => {
                submitted = true;
            };

            const onSuccess = (e) => {
                const { formId, instanceId } = e.detail || {};
                const form = embed.querySelector('form.hsfc-Form');
                const mine = instanceId && form?.dataset.instanceId
                    ? form.dataset.instanceId === instanceId
                    : !formId || formId === embed.dataset.formId.trim();
                if (mine && (submitted || form)) succeed();
            };

            const syncBusy = () => {
                const busy = source?.getAttribute('aria-busy') === 'true';
                button.disabled = busy || Boolean(source?.disabled);
                button.setAttribute('aria-busy', String(busy));
            };

            const sourceObserver = new MutationObserver(syncBusy);

            const sync = () => {
                const form = embed.querySelector('form.hsfc-Form');
                const next = form?.querySelector('.hsfc-Button[type="submit"]') || null;

                if (form) {
                    floatLabels(form);
                    form.querySelectorAll('.hsfc-DropdownOptions__List').forEach(watchList);
                }

                self.toggleAttribute('data-hubspot-ready', Boolean(next));
                if (submitted && !form && embed.childElementCount) succeed();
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

            const listObserver = new MutationObserver((records) => {
                records.forEach(({ target }) => {
                    if (target.getAttribute('aria-expanded') !== 'true') return;

                    requestAnimationFrame(() => {
                        const list = target.closest('.hsfc-DropdownInput')?.querySelector('.hsfc-DropdownOptions__List');
                        if (list) markMore(list);
                        scrollToList(target);
                    });
                });
            });
            listObserver.observe(embed, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });

            const revealInvalid = () => {
                let frames = 0;

                const check = () => {
                    const field = embed.querySelector(INVALID_FIELD);
                    if (field) return scrollToField(field);
                    if (++frames < INVALID.frames) requestAnimationFrame(check);
                };

                requestAnimationFrame(check);
            };

            button.addEventListener('click', () => {
                submitted = true;
                source?.click();
                revealInvalid();
            });
            embed.addEventListener('submit', onSubmit, true);
            window.addEventListener(SUCCESS_EVENT, onSuccess);
            actions?.replaceChildren(button);
            sync();
            sources.add(HUBSPOT.src(region, portalId));

            cleanups.push(() => {
                observer.disconnect();
                listObserver.disconnect();
                sourceObserver.disconnect();
                embed.removeEventListener('submit', onSubmit, true);
                window.removeEventListener(SUCCESS_EVENT, onSuccess);
                button.remove();
            });
        };

        const scrollToField = (field) => {
            const row = field.closest('.hsfc-Row') || field;
            const control = field.matches('.hsfc-RadioFieldGroup') ? field.querySelector('.hsfc-RadioInput') : field;
            const { top, bottom } = row.getBoundingClientRect();

            control?.focus({ preventScroll: true });
            if (top >= -INVALID.offset && bottom <= window.innerHeight) return;

            const lenis = baunfire.lenis;
            const reduced = window.__reduceMotion?.matches;

            if (!lenis) {
                row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
                return;
            }

            const { offset, ease, min, max, speed } = INVALID;

            lenis.scrollTo(row, {
                offset,
                immediate: reduced,
                duration: gsap.utils.clamp(min, max, min + Math.abs(top + offset) / speed),
                easing: gsap.parseEase(ease),
                force: true,
            });
        };

        const watchList = (list) => {
            if (list.hasAttribute('data-lenis-prevent')) return;

            list.setAttribute('data-lenis-prevent', '');
            list.addEventListener('scroll', () => markMore(list), { passive: true });
            listSizes.observe(list);
        };

        const markMore = (list) => {
            const more = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
            list.closest('.hsfc-DropdownOptions')?.toggleAttribute('data-g-more', more);
        };

        const scrollToList = (input) => {
            const list = input.closest('.hsfc-DropdownInput')?.querySelector('.hsfc-DropdownOptions');
            if (!list) return;

            const overflow = list.getBoundingClientRect().bottom + LIST.gap - window.innerHeight;
            if (overflow <= 0) return;

            const reduced = window.__reduceMotion?.matches;
            const lenis = baunfire.lenis;

            if (!lenis) {
                window.scrollBy({ top: overflow, behavior: reduced ? 'auto' : 'smooth' });
                return;
            }

            lenis.scrollTo(window.scrollY + overflow, {
                immediate: reduced,
                duration: LIST.duration,
                easing: gsap.parseEase(LIST.ease),
                force: true,
            });
        };

        const floatLabels = (form) => {
            form.querySelectorAll('.hsfc-FieldLabel').forEach(label => {
                const control = label.htmlFor ? form.querySelector(`#${CSS.escape(label.htmlFor)}`) : null;
                if (!control?.matches('textarea, input:not([type="radio"], [type="checkbox"], [type="hidden"])')) return;

                const own = label.textContent.replace(/\s+/g, ' ').trim().replace(/\s+\*$/, '*');
                const source = control.dataset.gPlaceholder ??= control.getAttribute('placeholder')?.trim() || '';
                if (!own && !source) return;

                const area = control.matches('textarea');
                const { text, hint } = own
                    ? { text: own, hint: area ? source : '' }
                    : area ? splitHint(source) : { text: source, hint: '' };

                if (label.dataset.gLabel !== text) label.dataset.gLabel = text;
                if ((area || own) && control.getAttribute('placeholder') !== (hint || ' ')) control.setAttribute('placeholder', hint || ' ');
            });
        };

        const splitHint = (source) => {
            const match = source.match(/^(.*?)\s*\(([^)]+)\)\s*(\*?)\s*$/);
            if (!match) return { text: source, hint: '' };

            return { text: `${match[1].replace(/\.$/, '')}${match[3]}`, hint: match[2].trim() };
        };

        const createButton = () => {
            const tpl = document.createElement('template');
            tpl.innerHTML = `
                <button type="button" class="g-btn g-hs-submit">
                    <span class="g-btn-icon is-lead" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
                    <span class="g-btn-text">Send</span>
                    <span class="g-btn-icon" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
                </button>
            `;
            return tpl.content.firstElementChild;
        };

        const loadHubspot = (src) => {
            document.head.querySelectorAll('script[src]').forEach(tag => tag.src === src && tag.remove());

            const tag = Object.assign(document.createElement('script'), { src, defer: true });
            tag.addEventListener('error', () => tag.remove());
            document.head.append(tag);
        };

        script();

        return () => cleanups.forEach(cleanup => cleanup());
    },
};

baunfire.HubspotForm = HubspotForm;

export default HubspotForm;
