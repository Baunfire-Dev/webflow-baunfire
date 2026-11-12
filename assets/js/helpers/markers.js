const COLORS = ['#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4', '#0aa5c8', '#f032e6', '#9a6324'];
const TAG = 'position:absolute;pointer-events:none;z-index:99999;font:600 11px/1.4 monospace;color:#fff;';

const ownClass = (node) => [...(node?.classList || [])].find((c) => !c.startsWith('g-') && !c.startsWith('w-'));

const nameOf = (node) => {
    if (!node) return '';
    const name = ownClass(node) || ownClass(node.firstElementChild) || node.classList[0] || node.tagName.toLowerCase();
    const twins = [...(node.parentElement?.children || [])].filter((child) => child.className === node.className);
    return twins.length > 1 ? `${name} ${twins.indexOf(node) + 1}` : name;
};

export const markersOn = () => new URLSearchParams(window.location.search).has('markers');

export const createMarkers = () => {
    const layer = document.createElement('div');
    const sections = [];
    const tags = new Map();
    const lines = new Set();
    document.body.append(layer);

    const color = (el) => {
        const section = el.closest('section, footer');
        if (!sections.includes(section)) sections.push(section);
        return COLORS[sections.indexOf(section) % COLORS.length];
    };

    const place = () => tags.forEach((tag, el) => {
        const rect = el.getBoundingClientRect();
        tag.style.top = `${rect.top + window.scrollY}px`;
        tag.style.left = `${rect.left + window.scrollX}px`;
        tag.style.width = `${Math.max(rect.width, 120)}px`;
    });

    const line = (start) => {
        if (lines.has(start)) return;
        lines.add(start);
        layer.insertAdjacentHTML('beforeend', `<div style="${TAG}position:fixed;left:0;right:0;top:${start}%;border-top:2px dashed #e6194b;"><span style="background:#e6194b;padding:2px 6px;position:absolute;right:0;">trigger ${start}%</span></div>`);
    };

    const observer = new ResizeObserver(place);
    observer.observe(document.body);

    return {
        add(el, start) {
            if (tags.has(el)) return;
            line(start);
            const tint = color(el);
            layer.insertAdjacentHTML('beforeend', `<div style="${TAG}border-top:2px solid ${tint};"><span style="background:${tint};padding:2px 6px;">${nameOf(el.closest('section, footer'))} › ${nameOf(el)}</span></div>`);
            tags.set(el, layer.lastElementChild);
            place();
        },
        played(el) {
            const tag = tags.get(el);
            if (tag) tag.style.opacity = '0.35';
        },
        destroy() {
            observer.disconnect();
            layer.remove();
        },
    };
};
