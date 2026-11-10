import { defineBlock } from '../app/baunfire.js';
import { createCardSlider } from '../helpers/card-slider.js';

const MODE = 'scroll';
const QUERY = '(min-width: 768px)';
const SCROLL_QUERY = '(min-width: 992px)';
const SCROLL = { speed: 0.8, entry: 20, corner: 24, read: 26, drift: 0.4, bottom: 2 };
const DURATION = 1.5;
const EASE = 'signature';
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
        const scrollMedia = window.matchMedia(SCROLL_QUERY);
        const scroll = MODE === 'scroll';
        let stop = null;
        let anchor = null;
        let last = null;
        let resized = null;
        let settle = null;

        self.toggleAttribute('data-carousel-scroll', scroll);

        const position = () => {
            const box = viewport.parentElement.getBoundingClientRect();
            return box.bottom > 0 && box.top < window.innerHeight ? box.top : null;
        };

        const remember = () => {
            if (!settle) last = position();
        };

        const restore = () => {
            if (anchor === null) return remember();
            scrollTo(viewport.parentElement.getBoundingClientRect().top + window.scrollY - anchor);
            anchor = null;
            remember();
        };

        const onResize = () => {
            if (!settle) resized = last;
            clearTimeout(settle);
            settle = setTimeout(() => {
                settle = null;
                resized = null;
                remember();
            }, 1000);
        };

        const update = () => {
            anchor = settle ? resized : position();

            stop?.();
            stop = scroll && scrollMedia.matches ? handleScroll(self, viewport, track, cards) ?? handleSlider(viewport, track, cards, tabs)
                : media.matches ? handleSlider(viewport, track, cards, tabs)
                : null;
        };

        update();
        anchor = null;
        media.addEventListener('change', update, { signal });
        scrollMedia.addEventListener('change', update, { signal });
        ScrollTrigger.addEventListener('refresh', restore);
        window.addEventListener('resize', onResize, { capture: true, signal });
        window.addEventListener('scroll', remember, { passive: true, signal });
        remember();
        stops.push(() => {
            clearTimeout(settle);
            ScrollTrigger.removeEventListener('refresh', restore);
            stop?.();
            self.removeAttribute('data-carousel-scroll');
        });
    };

    const scrollTo = (y) => {
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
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

        const slider = createCardSlider({
            viewport,
            track,
            cards,
            jump: { duration: DURATION, ease: EASE },
            onChange: (i) => tabs.forEach((tab, j) => tab.toggleAttribute('data-active', j === i)),
        });

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => slider.goTo(i), opts);
            tab.addEventListener('keydown', (e) => handleKeys(e, tabs, i), opts);
        });

        return () => {
            local.abort();
            slider.destroy();
            tabs.forEach(tab => tab.removeAttribute('data-active'));
        };
    };

    const handleScroll = (self, viewport, track, cards) => {
        const local = new AbortController();
        const main = viewport.parentElement;
        const pin = main.parentElement.matches('.cc-pin') ? main.parentElement : null;
        if (!pin) return null;

        const layout = { top: 0, lock: 0, lead: 0, hold: 0, corner: 0, shift: 0, ramp: 0, edge: 0 };
        const saved = { progress: null };
        const setX = gsap.quickSetter(track, 'x', 'px');
        const setY = gsap.quickSetter(main, 'y', 'px');

        const distance = () => Math.max(0, track.offsetWidth - main.clientWidth);

        const measure = () => {
            const vh = window.innerHeight;
            const height = main.offsetHeight;
            const rows = viewport.getBoundingClientRect();
            const box = main.getBoundingClientRect();
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            const center = (vh - rows.height) / 2 - (rows.top - box.top);
            const fit = vh - height - SCROLL.bottom * rem;
            const speed = SCROLL.speed;

            layout.top = Math.round(height <= vh ? Math.max(Math.min(center, fit), (vh - height) / 2) : center);
            layout.lead = vh - layout.top;
            layout.lock = pin.getBoundingClientRect().top + window.scrollY - layout.top;
            layout.corner = Math.max(1, Math.min(SCROLL.corner * rem, distance() / speed / 2));
            layout.shift = Math.min(SCROLL.entry * rem, distance() / 2);
            layout.ramp = (layout.shift + Math.sqrt(layout.shift ** 2 + 2 * layout.shift * layout.corner * speed)) / speed;
            layout.edge = distance() + layout.shift - speed * (layout.ramp + layout.corner) / 2 + speed * layout.corner;
            layout.hold = layout.edge / speed + SCROLL.read * rem;

            self.style.setProperty('--cc-top', `${layout.top}px`);
            pin.style.height = `${Math.round(height + layout.hold)}px`;
        };

        const bend = (d) => {
            const { corner } = layout;
            return Math.abs(d) < corner ? (corner - Math.abs(d)) ** 2 / (4 * corner) : 0;
        };

        const slide = (d) => {
            const { corner, shift, ramp, edge } = layout;
            const speed = SCROLL.speed;

            if (d <= -ramp) return shift;
            if (d < corner) return shift - speed * (d + ramp) ** 2 / (2 * (ramp + corner));

            const u = d - edge / speed;
            if (u <= 0) return shift - speed * (ramp + corner) / 2 - speed * (d - corner);

            const ease = Math.min(u, corner);
            const eased = ease - (1 - SCROLL.drift) * ease * ease / (2 * corner);
            const after = Math.max(0, u - corner) * SCROLL.drift;
            return -distance() - speed * (eased + after);
        };

        const render = (st) => {
            const d = st.scroll() - layout.lock;
            setX(slide(d));
            setY(bend(d) - bend(d - layout.hold));
        };

        measure();

        const trigger = ScrollTrigger.create({
            trigger: pin,
            start: () => layout.lock - Math.max(layout.lead, layout.ramp, layout.corner),
            end: 'bottom top',
            onUpdate: render,
            onRefresh: render,
        });

        const place = () => {
            const d = window.scrollY - layout.lock;
            return layout.hold > 0 && d >= 0 && d <= layout.hold ? d / layout.hold : null;
        };

        const keep = (progress) => {
            if (progress !== null) scrollTo(layout.lock + progress * layout.hold);
        };

        let frame = 0;
        const quick = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const progress = place();
                measure();
                keep(progress);
                render(trigger);
            });
        };

        const onRefreshInit = () => {
            saved.progress = place();
            measure();
        };

        const onRefresh = () => {
            keep(saved.progress);
            saved.progress = null;
            render(trigger);
        };

        window.addEventListener('resize', quick, { passive: true, signal: local.signal });

        ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
        ScrollTrigger.addEventListener('refresh', onRefresh);

        track.addEventListener('focusin', (e) => {
            const card = cards.find(item => item.contains(e.target));
            if (!card || !distance()) return;

            const d = layout.corner + (Math.min(card.offsetLeft, distance()) - layout.shift + SCROLL.speed * (layout.ramp + layout.corner) / 2) / SCROLL.speed;
            scrollTo(layout.lock + Math.max(0, Math.min(d, layout.hold)));
        }, { signal: local.signal });

        const settle = gsap.delayedCall(0.15, () => ScrollTrigger.refresh()).pause();
        const size = { main: 0, track: 0 };
        const observer = new ResizeObserver(() => {
            const next = { main: main.offsetHeight, track: track.offsetWidth };
            if (next.main === size.main && next.track === size.track) return;
            Object.assign(size, next);
            quick();
            settle.restart(true);
        });

        observer.observe(main);
        observer.observe(track);

        ScrollTrigger.refresh();
        render(trigger);

        return () => {
            local.abort();
            observer.disconnect();
            settle.kill();
            cancelAnimationFrame(frame);
            ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
            ScrollTrigger.removeEventListener('refresh', onRefresh);
            trigger.kill();
            pin.style.removeProperty('height');
            self.style.removeProperty('--cc-top');
            gsap.set([track, main], { clearProps: 'transform' });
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
