import { defineBlock } from '../app/baunfire.js';
import { createCardSlider } from '../helpers/card-slider.js';

const MODE = 'scroll';
const QUERY = '(min-width: 768px)';
const SCROLL_QUERY = '(min-width: 992px)';
const SCROLL = { scrub: true, speed: 1, edge: 16 };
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

        const layout = { top: 0, lead: 0, tail: 0 };
        const saved = { progress: null };

        const distance = () => Math.max(0, track.offsetWidth - main.clientWidth);

        const measure = () => {
            const vh = window.innerHeight;
            const height = main.offsetHeight;
            const rows = viewport.getBoundingClientRect();
            const box = main.getBoundingClientRect();
            const block = height <= vh ? height : rows.height;
            const offset = height <= vh ? 0 : rows.top - box.top;

            layout.top = Math.round((vh - block) / 2 - offset);
            layout.lead = vh - layout.top;
            layout.tail = layout.top + height;

            self.style.setProperty('--cc-top', `${layout.top}px`);
            pin.style.height = `${Math.round(height + hold())}px`;
        };

        const entry = () => Math.min(distance(), layout.lead * SCROLL.speed / SCROLL.edge);
        const exit = () => layout.tail * SCROLL.speed / SCROLL.edge;
        const hold = () => (distance() - entry()) / SCROLL.speed;

        measure();

        const ease = (progress) => {
            const total = layout.lead + hold() + layout.tail;
            const travel = distance() + exit();
            const at = progress * total;

            if (at < layout.lead) return entry() * (at / layout.lead) ** SCROLL.edge / travel;
            if (at < layout.lead + hold()) return (entry() + (at - layout.lead) * SCROLL.speed) / travel;

            const out = (at - layout.lead - hold()) / layout.tail;
            return (distance() + exit() * (1 - (1 - out) ** SCROLL.edge)) / travel;
        };

        const tween = gsap.fromTo(track, {
            x: 0,
        }, {
            x: () => -distance() - exit(),
            ease,
            scrollTrigger: {
                trigger: pin,
                start: 'top bottom',
                end: 'bottom top',
                scrub: SCROLL.scrub,
                invalidateOnRefresh: true,
            },
        });

        const onRefreshInit = () => {
            const st = tween.scrollTrigger;
            saved.progress = st?.isActive ? st.progress : null;
            measure();
        };

        const onRefresh = () => {
            const st = tween.scrollTrigger;
            if (saved.progress === null || !st) return;

            scrollTo(st.start + saved.progress * (st.end - st.start));
            saved.progress = null;
        };

        ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
        ScrollTrigger.addEventListener('refresh', onRefresh);

        track.addEventListener('focusin', (e) => {
            const card = cards.find(item => item.contains(e.target));
            const st = tween.scrollTrigger;
            if (!card || !distance()) return;

            scrollTo(st.start + layout.lead + Math.max(0, Math.min(card.offsetLeft, distance()) - entry()) / SCROLL.speed);
        }, { signal: local.signal });

        ScrollTrigger.refresh();

        return () => {
            local.abort();
            ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
            ScrollTrigger.removeEventListener('refresh', onRefresh);
            tween.scrollTrigger?.kill();
            tween.kill();
            pin.style.removeProperty('height');
            self.style.removeProperty('--cc-top');
            gsap.set(track, { clearProps: 'transform' });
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
