import { defineBlock } from '../app/baunfire.js';

const ICON = '<span class="ia-faq-icon" aria-hidden="true"><span class="ia-faq-icon-bar"></span><span class="ia-faq-icon-bar"></span></span>';

export default defineBlock('section.insight-article', (els) => {
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleFaqs(self);
        });
    };

    const itemHTML = ({ question, answer }) => `
        <div class="ia-faq g-accordion-item" data-accordion-item>
            <h3 class="ia-faq-heading g-accordion-heading">
                <button type="button" class="ia-faq-toggle g-accordion-toggle" data-accordion-toggle>
                    <span class="ia-faq-question">${question}</span>${ICON}
                </button>
            </h3>
            <div class="g-accordion-panel" data-accordion-panel>
                <div class="g-accordion-clip">
                    <div class="ia-faq-body g-accordion-body">${answer.join('')}</div>
                </div>
            </div>
            <span class="ia-faq-line" aria-hidden="true"><span class="ia-faq-fill"></span></span>
        </div>`;

    const readFaqs = (list) => {
        const items = [];

        [...list.children].forEach(node => {
            if (node.tagName === 'H3') {
                items.push({ question: node.innerHTML.trim(), text: node.textContent.trim(), answer: [] });
                return;
            }
            if (items.length && node.textContent.trim()) items.at(-1).answer.push(node.outerHTML);
        });

        return items.filter(item => item.text && item.answer.length);
    };

    const handleSchema = (self, items) => {
        const holder = document.createElement('div');
        const schema = Object.assign(document.createElement('script'), { type: 'application/ld+json' });

        schema.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: items.map(({ text, answer }) => {
                holder.innerHTML = answer.join(' ');
                return { '@type': 'Question', name: text, acceptedAnswer: { '@type': 'Answer', text: holder.textContent.trim() } };
            }),
        });

        self.append(schema);
        cleanups.push(() => schema.remove());
    };

    const handleFaqs = (self) => {
        const list = self.querySelector('.ia-faqs-list');
        if (!list || list.hasAttribute('data-accordion')) return;

        const items = readFaqs(list);
        if (!items.length) {
            list.replaceChildren();
            return;
        }

        list.innerHTML = items.map(itemHTML).join('');
        list.setAttribute('data-accordion', 'single');
        handleSchema(self, items);
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
