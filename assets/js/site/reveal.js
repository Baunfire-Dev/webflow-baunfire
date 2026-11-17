import baunfire from '../app/baunfire.js';
import { fontsReady } from '../helpers/fonts.js';
import { createMarkers, markersOn } from '../helpers/markers.js';

const EASE = 'expo.out';
const HIDDEN = 'opacity,visibility,transform';

const SPLIT = {
    words: { type: 'words', mask: 'words', wordsClass: 'g-reveal-word', from: { yPercent: 100 }, duration: 0.8, stagger: 0.03375, keep: true },
    display: { type: 'words', mask: 'words', wordsClass: 'g-reveal-word', from: { yPercent: 100 }, duration: 0.8, stagger: 0.0675, ease: 'signature', keep: true },
    lines: { type: 'lines', linesClass: 'g-reveal-line', autoSplit: true, from: { yPercent: 50, autoAlpha: 0 }, duration: 1.25, stagger: 0.0675, keep: true },
};
SPLIT['lines-before'] = SPLIT.lines;

const FADE = { duration: 1.5, stagger: 0.125 };
const LEAD = { first: 0.15, page: 0.1, groups: -0.56 };
const GROUP = { duration: 1.5, distance: '4em', stagger: 0.1, start: 75 };
const SOLO = ['.home-logo-garden-inner', '.work-listing-inner', '.itc-wrap', '.grid-insights-listing-inner', '.cf-list'];
const TOGETHER = ['.itc-content', '.cf-item'];
const FOLLOW = ['.wl-cta'];
const START = { '.wl-list > *': 85, '.gil-list > *': 85, '.gil-head': 85 };

const seconds = (value, fallback) => {
    const ms = parseFloat(value);
    return Number.isNaN(ms) ? fallback : ms / 1000;
};

const fade = (els) => gsap.fromTo(els, { y: '1em', autoAlpha: 0 }, {
    y: 0, autoAlpha: 1, duration: FADE.duration, stagger: FADE.stagger, ease: EASE, clearProps: HIDDEN,
});

const text = (el) => {
    const config = SPLIT[el.dataset.reveal];
    if (!config) return fade(el);

    const { from, duration, stagger, ease = EASE, keep, ...options } = config;
    gsap.set(el, { clearProps: HIDDEN });
    const split = SplitText.create(el, options);

    return gsap.from(split[options.type], {
        ...from, duration, stagger, ease, clearProps: 'transform', onComplete: () => !keep && split.revert(),
    });
};

const intro = (els, lead, units = []) => {
    const tl = gsap.timeline();
    const of = (kind) => els.filter((el) => el.dataset.reveal === kind);

    [...of('display'), ...of('words')].forEach((el) => tl.add(text(el), lead));
    const after = tl.duration() || lead;
    tl.addLabel('afterHeading', after);

    of('lines-before').forEach((el) => tl.add(text(el), Math.max(0, after - 1.2)));
    of('lines').forEach((el) => tl.add(text(el), Math.max(0, after - 0.625)));
    if (of('fade').length) tl.add(fade(of('fade')), Math.max(0, after - 0.4325));
    units.forEach((items, i) => tl.add(group(items), Math.max(0, after + LEAD.groups) + i * GROUP.stagger));

    return tl;
};

const startOf = (el) => {
    const tuned = Object.entries(START).find(([selector]) => el.matches(selector))?.[1];
    return parseFloat((el.dataset.start || '').split(' ').pop()) || tuned || GROUP.start;
};

const pixels = (node, value) => (/[^r]em$/.test(value) ? parseFloat(value) * parseFloat(getComputedStyle(node).fontSize) : value);

const groupItems = (group) => {
    const stagger = seconds(group.dataset.stagger, GROUP.stagger);
    const distance = pixels(group, group.dataset.distance || GROUP.distance);
    const children = [...group.children].filter((child) => child.dataset.ignore !== 'true');

    if (!children.length) return [{ el: group, time: 0, distance }];

    return children.flatMap((child, i) => {
        const time = i * stagger;
        const nested = child.matches('[data-reveal-group-nested]') ? child : child.querySelector('[data-reveal-group-nested]');

        if (!nested) return [{ el: child, time, distance: child.dataset.distance ? pixels(child, child.dataset.distance) : distance }];

        const nestedStagger = seconds(nested.dataset.stagger, stagger);
        const nestedDistance = nested.dataset.distance ? pixels(nested, nested.dataset.distance) : distance;

        return [...nested.children]
            .filter((el) => el.dataset.ignore !== 'true')
            .map((el, j) => ({ el, time: time + j * nestedStagger, distance: nestedDistance, nest: nested, order: nested.dataset.revealOrder, stagger: nestedStagger }));
    });
};

const arrange = (items) => {
    const spots = items.filter((item) => item.order === 'center').map((item) => {
        const frame = (item.nest.closest('[data-carousel-viewport]') || document.documentElement).getBoundingClientRect();
        const box = (item.el.firstElementChild || item.el).getBoundingClientRect();
        return { item, gap: Math.abs(box.left + box.width / 2 - (frame.left + frame.width / 2)), half: box.width / 2 };
    }).sort((a, b) => a.gap - b.gap);

    if (!spots.length) return items;

    const start = Math.min(...spots.map(({ item }) => item.time));
    let rank = 0;
    let anchor = spots[0].gap;
    const times = new Map(spots.map(({ item, gap, half }) => {
        if (gap - anchor > half) {
            rank += 1;
            anchor = gap;
        }
        return [item, start + rank * item.stagger];
    }));

    return items.map((item) => (times.has(item) ? { ...item, time: times.get(item) } : item));
};

const group = (items) => {
    const tl = gsap.timeline();
    arrange(items).forEach(({ el, time }) => {
        tl.to(el, { y: 0, autoAlpha: 1, duration: GROUP.duration, ease: EASE, clearProps: HIDDEN }, time);
    });
    return tl;
};

export const Reveal = {
    selector: '[data-reveal], [data-reveal-group]',

    mount(els, baunfire, container) {
        if (window.__reduceMotion?.matches) return;

        const ctx = baunfire.ctx;
        const shared = [...document.querySelectorAll(Reveal.selector)].filter((el) => !container.contains(el));
        const all = [...els, ...shared];
        const groups = new Map(all.filter((el) => el.hasAttribute('data-reveal-group')).map((el) => [el, groupItems(el)]));
        const texts = all.filter((el) => el.hasAttribute('data-reveal') && !el.closest('[data-reveal-group]'));
        const solo = new Set();

        [...groups].filter(([el]) => SOLO.some((selector) => el.matches(selector))).forEach(([el, items]) => {
            groups.delete(el);
            let lead;
            items.forEach((item) => {
                const unit = groups.get(lead);
                const set = item.nest && TOGETHER.some((selector) => item.nest.matches(selector)) ? item.nest : null;
                if (unit && (FOLLOW.some((selector) => item.el.matches(selector)) || (set && set === lead))) {
                    unit.push({ ...item, time: unit.length * GROUP.stagger });
                    return;
                }
                lead = set || item.el;
                groups.set(lead, [{ ...item, time: 0 }]);
                solo.add(lead);
            });
        });

        groups.forEach((items) => items.forEach(({ el, distance }) => gsap.set(el, { y: distance, autoAlpha: 0 })));
        gsap.set(texts, { autoAlpha: 0 });

        const fold = window.innerHeight;
        const passed = (el) => el.getBoundingClientRect().bottom <= 0;
        const past = [...texts, ...groups.keys()].filter(passed);
        const now = texts.filter((el) => !past.includes(el) && el.getBoundingClientRect().top < fold);
        const shown = [...groups.keys()].filter((el) => !past.includes(el) && el.getClientRects().length && el.getBoundingClientRect().top < fold * startOf(el) / 100);
        const later = [...texts, ...groups.keys()].filter((el) => !past.includes(el) && !now.includes(el) && !shown.includes(el));
        const pending = new Set(later);

        const observers = new Map();
        const markers = markersOn() ? createMarkers() : null;
        let alive = true;
        let ready = false;
        let queued = false;

        const play = (el, delay = 0) => {
            pending.delete(el);
            markers?.played(el);
            ctx.add(() => (groups.has(el) ? group(groups.get(el)) : text(el)).delay(delay));
        };

        const finish = (el) => {
            pending.delete(el);
            observers.forEach((observer) => observer.unobserve(el));
            gsap.set(groups.has(el) ? groups.get(el).map((item) => item.el) : el, { clearProps: HIDDEN });
        };

        const sweep = () => {
            queued = false;
            if (!alive) return;
            pending.forEach((el) => passed(el) && finish(el));
            if (ready && atEnd()) {
                [...pending].filter((el) => el.getBoundingClientRect().top < window.innerHeight).forEach((el) => {
                    observers.forEach((observer) => observer.unobserve(el));
                    play(el);
                });
            }
            if (!pending.size) window.removeEventListener('scroll', onScroll);
        };

        const atEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

        const onScroll = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(sweep);
        };

        const observe = (el) => {
            const start = startOf(el);
            const margin = `0px 0px -${100 - start}% 0px`;

            if (!observers.has(margin)) {
                observers.set(margin, new IntersectionObserver((entries, observer) => {
                    let together = 0;
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting || !alive) return;
                        observer.unobserve(entry.target);
                        play(entry.target, solo.has(entry.target) ? together++ * GROUP.stagger : 0);
                    });
                }, { rootMargin: margin }));
            }

            observers.get(margin).observe(el);
            markers?.add(el, start);
        };

        past.forEach(finish);
        window.addEventListener('scroll', onScroll, { passive: true });

        fontsReady().then(() => {
            if (!alive) return;
            if (now.length || shown.length) {
                ctx.add(() => {
                    const tl = intro(now, baunfire.Transitions?.ready ? LEAD.page : LEAD.first, shown.map((el) => groups.get(el)));
                    document.dispatchEvent(new CustomEvent('baunfire:intro', { detail: { tl, container } }));
                });
            }
            later.filter((el) => pending.has(el)).forEach(observe);
            ready = true;
            onScroll();
        });

        return () => {
            alive = false;
            markers?.destroy();
            window.removeEventListener('scroll', onScroll);
            observers.forEach((observer) => observer.disconnect());
        };
    },
};

baunfire.Reveal = Reveal;

export default Reveal;
