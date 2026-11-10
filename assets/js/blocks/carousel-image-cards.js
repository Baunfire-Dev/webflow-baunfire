import { defineBlock } from '../app/baunfire.js';

const QUERY = '(min-width: 768px)';
const DURATION = 1.5;
const EASE = 'expo.out';
const ZOOM = { scale: 0.95, in: 0.6, out: 0.9 };
const KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

let uid = 0;

export default defineBlock('section.carousel-image-cards', (els) => {
    const controller = new AbortController();
    const { signal } = controller;
    const stops = [];

    const script = () => {
        els.forEach(self => handleCarousel(self));
    };

    const handleCarousel = (self) => {
        const viewport = self.querySelector('[data-carousel-viewport]');
        const track = self.querySelector('[data-carousel-track]');
        if (!viewport || !track) return;

        const cards = [...track.querySelectorAll(':scope > .cc-card')];
        if (!cards.length) return;

        const tabs = handleTabs(self.querySelector('[data-carousel-tabs]'), cards);
        const media = window.matchMedia(QUERY);
        let stop = null;

        const update = () => {
            stop?.();
            stop = media.matches ? handleSlider(viewport, track, cards, tabs) : null;
        };

        update();
        media.addEventListener('change', update, { signal });
        stops.push(() => stop?.());
    };

    const handleTabs = (list, cards) => {
        if (!list) return [];

        list.replaceChildren();

        return cards.map((card, i) => {
            const label = card.querySelector('.cc-tab')?.textContent.trim()
                || card.querySelector('.cc-title')?.textContent.trim()
                || `${i + 1}`;

            card.id ||= `carousel-card-${++uid}`;

            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'cc-tab g-p-sm';
            tab.textContent = label;
            tab.setAttribute('aria-controls', card.id);
            list.append(tab);

            return tab;
        });
    };

    const handleSlider = (viewport, track, cards, tabs) => {
        const local = new AbortController();
        const opts = { signal: local.signal };
        let snaps = [];
        let minX = 0;
        let index = 0;

        const measure = () => {
            minX = Math.min(0, viewport.parentElement.clientWidth - track.offsetWidth);
            snaps = cards.map(card => Math.max(minX, -card.offsetLeft));
        };

        const closest = (x) => snaps.reduce((best, snap, i) => (Math.abs(snap - x) < Math.abs(snaps[best] - x) ? i : best), 0);

        const setActive = (i) => {
            index = i;
            tabs.forEach((tab, j) => tab.toggleAttribute('data-active', j === i));
        };

        measure();

        const draggable = Draggable.create(track, {
            type: 'x',
            inertia: true,
            bounds: { minX, maxX: 0 },
            edgeResistance: 0.75,
            dragResistance: 0.05,
            throwResistance: 2000,
            maxDuration: 0.6,
            minDuration: 0.2,
            zIndexBoost: false,
            snap: { x: value => snaps[closest(value)] },
            onDragStart() { zoom(true); },
            onRelease() { zoom(false); },
            onDrag() { setActive(closest(this.x)); },
            onThrowUpdate() { setActive(closest(this.x)); },
        })[0];

        const zoom = (on) => {
            if (window.__reduceMotion?.matches) return;
            if (on) {
                const rect = viewport.getBoundingClientRect();
                gsap.set(viewport, { transformOrigin: `${window.innerWidth / 2 - rect.left}px 50%` });
            }
            gsap.to(viewport, {
                scale: on ? ZOOM.scale : 1,
                duration: on ? ZOOM.in : ZOOM.out,
                ease: EASE,
                overwrite: true,
            });
        };

        const goTo = (i) => {
            setActive(i);
            draggable.tween?.kill();
            gsap.to(track, {
                x: snaps[i],
                duration: window.__reduceMotion?.matches ? 0 : DURATION,
                ease: EASE,
                overwrite: true,
                onUpdate: () => draggable.update(),
            });
        };

        const refresh = () => {
            measure();
            draggable.applyBounds({ minX, maxX: 0 });
            if (minX < 0) draggable.enable();
            else draggable.disable();
            gsap.set(track, { x: snaps[index] });
            draggable.update();
        };

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => goTo(i), opts);
            tab.addEventListener('keydown', (e) => handleKeys(e, tabs, i), opts);
        });

        track.addEventListener('focusin', (e) => {
            const i = cards.findIndex(card => card.contains(e.target));
            if (i > -1 && i !== index) goTo(i);
        }, opts);

        const observer = new ResizeObserver(refresh);
        observer.observe(viewport);

        setActive(0);
        refresh();

        return () => {
            local.abort();
            observer.disconnect();
            draggable.kill();
            gsap.killTweensOf([track, viewport]);
            gsap.set(track, { clearProps: 'transform' });
            gsap.set(viewport, { clearProps: 'transform,transformOrigin' });
            tabs.forEach(tab => tab.removeAttribute('data-active'));
        };
    };

    const handleKeys = (e, tabs, i) => {
        if (!KEYS.includes(e.key)) return;
        e.preventDefault();

        const last = tabs.length - 1;
        const next = {
            ArrowRight: i === last ? 0 : i + 1,
            ArrowLeft: i === 0 ? last : i - 1,
            Home: 0,
            End: last,
        }[e.key];

        tabs[next].focus();
    };

    script();

    return () => {
        controller.abort();
        stops.forEach(stop => stop());
    };
});
