import baunfire from '../app/baunfire.js';
import { showFormSuccess } from '../helpers/form-success.js';

const ARROW = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M15.776 7.43957L10.8104 2.25029C10.527 1.97969 9.93107 1.88273 9.6078 2.19276C9.28558 2.49213 9.28558 3.0717 9.6078 3.38171L13.2545 7.17866H0.830843C0.371777 7.17866 0 7.54622 0 8.00008C0 8.45394 0.371777 8.82149 0.830843 8.82149H13.2545L9.60894 12.6196C9.28674 12.9189 9.26735 13.5283 9.60894 13.8085C9.93116 14.0695 10.5185 14.0791 10.8115 13.7414L15.776 8.56169C15.9915 8.34861 16.1478 7.79782 15.776 7.44092V7.43957Z"/></svg>`;

export const WebflowForm = {
    selector: '.g-form',

    mount(els) {
        const cleanups = [];

        const script = () => {
            els.forEach(self => handleForm(self));
        };

        const handleForm = (self) => {
            const form = self.querySelector('form');
            if (!form) return;

            const done = self.querySelector('.w-form-done');
            const source = form.querySelector('input[type="submit"]');
            const actions = form.querySelector('.g-form-actions');
            const panel = self.querySelector('.g-form-success');
            const fields = [...form.querySelectorAll('.g-field-input')];
            const button = createButton(source?.value?.trim() || 'Send');
            const label = button.querySelector('.g-btn-text');
            const idle = label.textContent;
            let succeeded = false;

            fields.forEach(prepareField);
            form.noValidate = true;
            (actions || form).append(button);
            self.setAttribute('data-form-ready', '');

            const validate = (field) => {
                const valid = field.checkValidity();
                field.setAttribute('aria-invalid', String(!valid));
                return valid;
            };

            const onSubmit = (e) => {
                const invalid = fields.filter(field => !validate(field));
                if (!invalid.length) return;

                e.preventDefault();
                e.stopImmediatePropagation();
                invalid[0].focus();
            };

            const onInput = (e) => {
                if (e.target.getAttribute?.('aria-invalid') === 'true') validate(e.target);
            };

            const syncBusy = () => {
                const busy = Boolean(source?.disabled);
                button.disabled = busy;
                button.setAttribute('aria-busy', String(busy));
                label.textContent = busy ? source.dataset.wait || idle : idle;
            };

            const succeed = () => {
                if (succeeded || !done || getComputedStyle(done).display === 'none') return;
                succeeded = true;
                if (panel) cleanups.push(showFormSuccess(panel));
            };

            const busyObserver = new MutationObserver(syncBusy);
            const doneObserver = new MutationObserver(succeed);

            if (source) busyObserver.observe(source, { attributes: true, attributeFilter: ['disabled'] });
            if (done) doneObserver.observe(done, { attributes: true, attributeFilter: ['style', 'class'] });

            form.addEventListener('submit', onSubmit, true);
            form.addEventListener('input', onInput);

            cleanups.push(() => {
                busyObserver.disconnect();
                doneObserver.disconnect();
                form.removeEventListener('submit', onSubmit, true);
                form.removeEventListener('input', onInput);
                self.removeAttribute('data-form-ready');
                button.remove();
            });
        };

        const prepareField = (field) => {
            const label = field.parentElement?.querySelector('.g-field-label');
            if (label && field.id) label.htmlFor = field.id;
            if (!field.getAttribute('placeholder')) field.setAttribute('placeholder', field.dataset.hint || ' ');
        };

        const createButton = (text) => {
            const tpl = document.createElement('template');
            tpl.innerHTML = `
                <button type="submit" class="g-btn g-form-submit">
                    <span class="g-btn-icon is-lead" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
                    <span class="g-btn-text">${text}</span>
                    <span class="g-btn-icon" aria-hidden="true"><span class="g-btn-icon-inner g-code-embed">${ARROW}</span></span>
                </button>
            `;
            return tpl.content.firstElementChild;
        };

        script();

        return () => cleanups.forEach(cleanup => cleanup());
    },
};

baunfire.WebflowForm = WebflowForm;

export default WebflowForm;
