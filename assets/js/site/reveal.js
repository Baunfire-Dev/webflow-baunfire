import baunfire from '../app/baunfire.js';
import { fontsReady } from '../helpers/fonts.js';
import { createMarkers, markersOn } from '../helpers/markers.js';

const TRIGGER = {
    start: 75,
    overrides: {
        '.wl-list > *': 85,
        '.gil-list > *': 85,
    },
};

const EASE = 'expo.out';
const HIDDEN = 'opacity,visibility,transform';

// Waiting state, set as an attribute instead of with gsap.set (theme/reveal.css), Harvey, Dec 2026, PageSpeed:
// gsap.set read each element's styles right after writing the previous one, which made the browser
// recalculate styles once per element on load (365 ms forced reflow on desktop). Writing attributes
// costs one recalculation for the whole page. Each animation writes its own start values with fromTo
// and then drops the attribute, so nothing jumps.
const WAITING = 'data-reveal-waiting';
const OFFSET = '--reveal-y';

const GROUP = {
    duration: 1.5,
    distance: '4em',
    stagger: 0.1,
};

const FADE = {
    duration: 1.5,
    stagger: 0.125,
};

const SPLIT = {
    words: {
        type: 'words',
        mask: 'words',
        wordsClass: 'g-reveal-word',
        from: { yPercent: 100 },
        duration: 0.8,
        stagger: 0.03375,
    },
    display: {
        type: 'words',
        mask: 'words',
        wordsClass: 'g-reveal-word',
        from: { yPercent: 100 },
        duration: 0.8,
        stagger: 0.0675,
        ease: 'signature',
    },
    lines: {
        type: 'lines',
        linesClass: 'g-reveal-line',
        autoSplit: true,
        from: { yPercent: 50, autoAlpha: 0 },
        duration: 1.25,
        stagger: 0.0675,
    },
};

SPLIT['lines-before'] = SPLIT.lines;

const INTRO = {
    firstLoad: 0.15,
    pageChange: 0.1,
    linesBefore: -1.2,
    lines: -0.625,
    fade: -0.4325,
    groups: -0.56,
};

const SOLO = [
    '.home-logo-garden-inner',
    '.work-listing-inner',
    '.itc-wrap',
    '.grid-insights-listing-inner',
    '.cf-list',
    '.cli-list',
];

const TOGETHER = [
    '.itc-content',
    '.cf-item',
    '.cli-item',
    '.wl-head',
];

const FOLLOW = [
    '.wl-cta',
];

export const Reveal = {
    selector: '[data-reveal], [data-reveal-group]',

    mount(els, baunfire, container) {
        if (window.__reduceMotion?.matches) return;

        const shared = [...document.querySelectorAll(this.selector)].filter((el) => !container.contains(el));
        const all = [...els, ...shared];

        const groups = new Map(
            all
                .filter((el) => el.hasAttribute('data-reveal-group'))
                .map((el) => [el, this.getGroupItems(el)])
        );

        const texts = all.filter((el) => el.hasAttribute('data-reveal') && !el.closest('[data-reveal-group]'));
        const solo = this.splitSoloGroups(groups);

        groups.forEach((items) => {
            items.forEach(({ el, distance }) => this.hide(el, distance));
        });

        texts.forEach((el) => this.hide(el));

        return this.handleTriggers({ baunfire, container, groups, texts, solo });
    },

    handleTriggers({ baunfire, container, groups, texts, solo }) {
        const ctx = baunfire.ctx;
        const fold = window.innerHeight;
        const targets = [...texts, ...groups.keys()];

        const isPast = (el) => el.getBoundingClientRect().bottom <= 0;
        const isAtEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

        const past = targets.filter(isPast);

        const now = texts.filter((el) => {
            return !past.includes(el) && el.getBoundingClientRect().top < fold;
        });

        const shown = [...groups.keys()].filter((el) => {
            if (past.includes(el) || !el.getClientRects().length) return false;
            return el.getBoundingClientRect().top < fold * this.getStart(el) / 100;
        });

        const later = targets.filter((el) => !past.includes(el) && !now.includes(el) && !shown.includes(el));
        const pending = new Set(later);

        const observers = new Map();
        const markers = markersOn() ? createMarkers() : null;

        let alive = true;
        let ready = false;
        let queued = false;

        const play = (el, delay = 0) => {
            pending.delete(el);
            markers?.played(el);

            ctx.add(() => {
                const tween = groups.has(el) ? this.playGroup(groups.get(el)) : this.playText(el);
                return tween.delay(delay);
            });
        };

        const finish = (el) => {
            pending.delete(el);
            observers.forEach((observer) => observer.unobserve(el));

            const reset = groups.has(el) ? groups.get(el).map((item) => item.el) : el;
            this.show(reset);
        };

        const playOnScreen = () => {
            [...pending]
                .filter((el) => el.getBoundingClientRect().top < window.innerHeight)
                .forEach((el) => {
                    observers.forEach((observer) => observer.unobserve(el));
                    play(el);
                });
        };

        const sweep = () => {
            queued = false;
            if (!alive) return;

            pending.forEach((el) => {
                if (isPast(el)) finish(el);
            });

            if (ready && isAtEnd()) playOnScreen();
            if (!pending.size) window.removeEventListener('scroll', onScroll);
        };

        const onScroll = () => {
            if (queued) return;

            queued = true;
            requestAnimationFrame(sweep);
        };

        const observe = (el) => {
            const start = this.getStart(el);
            const margin = `0px 0px -${100 - start}% 0px`;

            if (!observers.has(margin)) {
                const observer = new IntersectionObserver((entries, self) => {
                    let together = 0;

                    entries.forEach((entry) => {
                        if (!entry.isIntersecting || !alive) return;

                        self.unobserve(entry.target);
                        play(entry.target, solo.has(entry.target) ? together++ * GROUP.stagger : 0);
                    });
                }, { rootMargin: margin });

                observers.set(margin, observer);
            }

            observers.get(margin).observe(el);
            markers?.add(el, start);
        };

        const playIntro = () => {
            if (!now.length && !shown.length) return;

            ctx.add(() => {
                const delay = baunfire.Transitions?.ready ? INTRO.pageChange : INTRO.firstLoad;
                const units = shown.map((el) => groups.get(el));
                const tl = this.playIntro(now, delay, units);

                document.dispatchEvent(new CustomEvent('baunfire:intro', { detail: { tl, container } }));
            });
        };

        past.forEach(finish);
        window.addEventListener('scroll', onScroll, { passive: true });

        fontsReady().then(() => {
            if (!alive) return;

            playIntro();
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

    playIntro(els, delay, units = []) {
        const tl = gsap.timeline();
        const ofType = (type) => els.filter((el) => el.dataset.reveal === type);

        [...ofType('display'), ...ofType('words')].forEach((el) => {
            tl.add(this.playText(el), delay);
        });

        const after = tl.duration() || delay;
        const at = (offset) => Math.max(0, after + offset);

        tl.addLabel('afterHeading', after);

        // --reveal-delay (CSS, per element and breakpoint) pushes one intro reveal later than its
        // usual slot, e.g. to play an image after the form on desktop but in page order on phones.
        const extra = (el) => this.parseTime(getComputedStyle(el).getPropertyValue('--reveal-delay'));

        ofType('lines-before').forEach((el) => tl.add(this.playText(el), at(INTRO.linesBefore) + extra(el)));
        ofType('lines').forEach((el) => tl.add(this.playText(el), at(INTRO.lines) + extra(el)));

        const fades = ofType('fade');
        const delayed = fades.filter((el) => extra(el) > 0);
        const together = fades.filter((el) => !delayed.includes(el));
        if (together.length) tl.add(this.playFade(together), at(INTRO.fade));
        delayed.forEach((el) => tl.add(this.playFade(el), at(INTRO.fade) + extra(el)));

        units.forEach((items, i) => {
            tl.add(this.playGroup(items), at(INTRO.groups) + i * GROUP.stagger);
        });

        return tl;
    },

    playText(el) {
        const config = SPLIT[el.dataset.reveal];
        if (!config) return this.playFade(el);

        const { from, duration, stagger, ease = EASE, ...options } = config;
        let tween;

        this.show(el);

        SplitText.create(el, {
            ...options,
            onSplit: (split) => {
                const next = gsap.from(split[options.type], {
                    ...from,
                    duration,
                    stagger,
                    ease,
                    clearProps: 'transform',
                });

                if (tween) this.swapTween(tween, next);
                tween = next;
            },
        });

        return tween;
    },

    swapTween(prev, next) {
        if (prev.progress() === 1) next.progress(1);
        else prev.parent?.add(next, prev.startTime());

        prev.kill();
    },

    playFade(els) {
        const tween = gsap.fromTo(els, {
            y: '1em',
            autoAlpha: 0,
        }, {
            y: 0,
            autoAlpha: 1,
            duration: FADE.duration,
            stagger: FADE.stagger,
            ease: EASE,
            clearProps: HIDDEN,
        });

        this.show(els);
        return tween;
    },

    playGroup(items) {
        const tl = gsap.timeline();

        this.arrangeFromCenter(items).forEach(({ el, time, distance }) => {
            tl.fromTo(el, {
                y: distance,
                autoAlpha: 0,
            }, {
                y: 0,
                autoAlpha: 1,
                duration: GROUP.duration,
                ease: EASE,
                clearProps: HIDDEN,
            }, time);

            this.show(el);
        });

        return tl;
    },

    hide(el, distance) {
        if (!distance) {
            el.setAttribute(WAITING, 'fade');
            return;
        }

        el.style.setProperty(OFFSET, typeof distance === 'number' ? `${distance}px` : distance);
        el.setAttribute(WAITING, 'move');
    },

    show(els) {
        (Array.isArray(els) ? els : [els]).forEach((el) => {
            if (!el.hasAttribute(WAITING)) return;

            el.removeAttribute(WAITING);
            el.style.removeProperty(OFFSET);
        });
    },

    getStart(el) {
        const fromAttribute = parseFloat((el.dataset.start || '').split(' ').pop());
        const fromOverride = Object.entries(TRIGGER.overrides).find(([selector]) => el.matches(selector))?.[1];

        return fromAttribute || fromOverride || TRIGGER.start;
    },

    getGroupItems(group) {
        const stagger = this.toSeconds(group.dataset.stagger, GROUP.stagger);
        const distance = this.toPixels(group, group.dataset.distance || GROUP.distance);
        const children = [...group.children].filter((child) => child.dataset.ignore !== 'true');

        if (!children.length) return [{ el: group, time: 0, distance }];

        const marked = [...group.querySelectorAll('[data-reveal-item]')].filter((el) => el.closest('[data-reveal-group]') === group);

        if (marked.length) {
            return marked.map((el, i) => ({
                el,
                time: i * stagger,
                distance: el.dataset.distance ? this.toPixels(el, el.dataset.distance) : distance,
            }));
        }

        return children.flatMap((child, i) => {
            const time = i * stagger;
            const nested = child.matches('[data-reveal-group-nested]') ? child : child.querySelector('[data-reveal-group-nested]');

            if (!nested) {
                const own = child.dataset.distance ? this.toPixels(child, child.dataset.distance) : distance;
                return [{ el: child, time, distance: own }];
            }

            const nestedStagger = this.toSeconds(nested.dataset.stagger, stagger);
            const nestedDistance = nested.dataset.distance ? this.toPixels(nested, nested.dataset.distance) : distance;

            return [...nested.children]
                .filter((el) => el.dataset.ignore !== 'true')
                .map((el, j) => ({
                    el,
                    time: time + j * nestedStagger,
                    distance: nestedDistance,
                    nest: nested,
                    order: nested.dataset.revealOrder,
                    stagger: nestedStagger,
                }));
        });
    },

    splitSoloGroups(groups) {
        const solo = new Set();
        const matchesAny = (el, selectors) => selectors.some((selector) => el.matches(selector));

        [...groups]
            .filter(([el]) => matchesAny(el, SOLO))
            .forEach(([el, items]) => {
                groups.delete(el);
                let lead;

                items.forEach((item) => {
                    const unit = groups.get(lead);
                    const set = item.nest && matchesAny(item.nest, TOGETHER) ? item.nest : null;
                    const joins = unit && (matchesAny(item.el, FOLLOW) || (set && set === lead));

                    if (joins) {
                        unit.push({ ...item, time: unit.length * GROUP.stagger });
                        return;
                    }

                    lead = set || item.el;
                    groups.set(lead, [{ ...item, time: 0 }]);
                    solo.add(lead);
                });
            });

        return solo;
    },

    arrangeFromCenter(items) {
        const spots = items
            .filter((item) => item.order === 'center')
            .map((item) => {
                const viewport = item.nest.closest('[data-carousel-viewport]') || document.documentElement;
                const frame = viewport.getBoundingClientRect();
                const box = (item.el.firstElementChild || item.el).getBoundingClientRect();
                const center = frame.left + frame.width / 2;

                return {
                    item,
                    gap: Math.abs(box.left + box.width / 2 - center),
                    half: box.width / 2,
                };
            })
            .sort((a, b) => a.gap - b.gap);

        if (!spots.length) return items;

        const start = Math.min(...spots.map(({ item }) => item.time));
        const times = new Map();
        let rank = 0;
        let anchor = spots[0].gap;

        spots.forEach(({ item, gap, half }) => {
            if (gap - anchor > half) {
                rank += 1;
                anchor = gap;
            }

            times.set(item, start + rank * item.stagger);
        });

        return items.map((item) => (times.has(item) ? { ...item, time: times.get(item) } : item));
    },

    parseTime(value) {
        const time = parseFloat(value);
        if (Number.isNaN(time)) return 0;
        return /ms\s*$/.test(value) ? time / 1000 : time;
    },

    toSeconds(value, fallback) {
        const ms = parseFloat(value);
        return Number.isNaN(ms) ? fallback : ms / 1000;
    },

    toPixels(node, value) {
        if (!/[^r]em$/.test(value)) return value;
        return parseFloat(value) * parseFloat(getComputedStyle(node).fontSize);
    },
};

baunfire.Reveal = Reveal;

export default Reveal;
