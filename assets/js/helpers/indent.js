import { fontsReady } from './fonts.js';

export const fitIndent = (heading, { max = 3.6, property = '--indent', query = '(min-width: 992px)', gap = 2 } = {}) => {
    const blocks = heading ? [...heading.querySelectorAll('.w-richtext > *')] : [];
    if (!blocks.length) return () => {};

    const local = new AbortController();
    const media = window.matchMedia(query);
    let frame = 0;

    const measure = (block, html) => {
        block.parentElement.insertAdjacentHTML('beforeend', `<span aria-hidden="true" style="position: absolute; top: 0; left: 0; visibility: hidden; white-space: nowrap; pointer-events: none;">${html}</span>`);
        const probe = block.parentElement.lastElementChild;
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
    };

    const update = () => {
        if (!media.matches) {
            heading.style.removeProperty(property);
            return;
        }

        const widths = blocks.flatMap((block, i) => block.innerHTML
            .split(/<br\s*\/?>/i)
            .slice(i === 0 ? 1 : 0)
            .map(html => measure(block, html)));

        if (!widths.length) {
            heading.style.removeProperty(property);
            return;
        }

        const limit = max * parseFloat(getComputedStyle(blocks[0]).fontSize);
        const room = blocks[0].clientWidth - Math.max(...widths) - gap;
        heading.style.setProperty(property, `${Math.floor(Math.max(0, Math.min(limit, room)))}px`);
    };

    const queue = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(queue);
    observer.observe(heading);
    media.addEventListener('change', queue, { signal: local.signal });
    fontsReady().then(() => !local.signal.aborted && update());
    update();

    return () => {
        local.abort();
        observer.disconnect();
        cancelAnimationFrame(frame);
        heading.style.removeProperty(property);
    };
};
