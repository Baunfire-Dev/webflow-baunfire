const closestIndex = (snaps, x) => snaps.reduce((best, snap, i) => (Math.abs(snap - x) < Math.abs(snaps[best] - x) ? i : best), 0);

const SWIPE = { distance: 40, window: 60, power: 3, minPower: 2, min: 0.4 };

export const createCardSlider = ({ viewport, track, cards, bound = viewport.parentElement, jump, zoom, paged, swipe = 'inertia', onChange }) => {
    const local = new AbortController();
    const pages = paged ? window.matchMedia(paged) : null;
    const state = { snaps: [], minX: 0, index: 0, pressed: 0, samples: [] };

    const pageStarts = () => {
        if (!pages?.matches) return cards.map((_, i) => i);

        const width = bound.clientWidth;
        const starts = [0];

        cards.forEach((card, i) => {
            const left = cards[starts[starts.length - 1]].offsetLeft;
            if (card.offsetLeft + card.offsetWidth - left > width + 1) starts.push(i);
        });

        return starts;
    };

    const measure = () => {
        state.minX = Math.min(0, bound.clientWidth - track.offsetWidth);
        const snaps = pageStarts().map(i => Math.max(state.minX, -cards[i].offsetLeft));
        state.snaps = pages?.matches ? [...new Set(snaps)] : snaps;
    };

    const stopFor = (card) => {
        const left = card.offsetLeft;
        return state.snaps.reduce((found, snap, k) => (-snap <= left + 1 ? k : found), 0);
    };

    const setActive = (i) => {
        state.index = i;
        onChange?.(i, state.snaps, state.minX < 0);
    };

    const scale = (on) => {
        if (!zoom || window.__reduceMotion?.matches) return;

        if (on) {
            const rect = viewport.getBoundingClientRect();
            gsap.set(viewport, { transformOrigin: `${window.innerWidth / 2 - rect.left}px 50%` });
        }

        gsap.to(viewport, {
            scale: on ? zoom.scale : 1,
            duration: on ? zoom.in : zoom.out,
            ease: zoom.ease,
            overwrite: true,
        });
    };

    const release = (distance, velocity) => {
        const rate = distance ? velocity / distance : 0;
        if (rate <= 0) return null;

        const duration = Math.max(SWIPE.min, Math.min(jump.duration, SWIPE.power / rate));
        const power = Math.max(SWIPE.minPower, Math.min(SWIPE.power, rate * duration));

        return { duration, ease: t => 1 - (1 - t) ** power };
    };

    const goTo = (i, velocity = 0) => {
        const index = Math.max(0, Math.min(state.snaps.length - 1, i));
        const x = state.snaps[index];
        const motion = release(x - gsap.getProperty(track, 'x'), velocity) ?? jump;

        setActive(index);
        draggable.tween?.kill();
        gsap.to(track, {
            x,
            duration: window.__reduceMotion?.matches ? 0 : motion.duration,
            ease: motion.ease,
            overwrite: true,
            onUpdate: () => draggable.update(),
        });
    };

    const sample = (x) => {
        const now = performance.now();
        state.samples.push({ t: now, x });
        state.samples = state.samples.filter(s => now - s.t <= SWIPE.window);
    };

    const velocity = () => {
        const now = performance.now();
        const recent = state.samples.filter(s => now - s.t <= SWIPE.window);
        if (recent.length < 2) return 0;
        const first = recent[0];
        const last = recent[recent.length - 1];
        return last.t > first.t ? (last.x - first.x) / ((last.t - first.t) / 1000) : 0;
    };

    const settle = (self) => {
        const moved = self.endX - self.startX;
        let target = closestIndex(state.snaps, self.endX);

        if (target === state.pressed && Math.abs(moved) > SWIPE.distance) {
            target = state.pressed + (moved < 0 ? 1 : -1);
        }

        goTo(target, velocity());
    };

    measure();

    const jumpSwipe = swipe === 'jump';

    const draggable = Draggable.create(track, {
        type: 'x',
        inertia: !jumpSwipe,
        bounds: { minX: state.minX, maxX: 0 },
        edgeResistance: 0.75,
        dragResistance: 0.05,
        throwResistance: 2000,
        maxDuration: 0.6,
        minDuration: 0.2,
        zIndexBoost: false,
        snap: jumpSwipe ? undefined : { x: value => state.snaps[closestIndex(state.snaps, value)] },
        onPress() {
            if (!jumpSwipe) return;
            gsap.killTweensOf(track);
            this.update();
            state.pressed = state.index;
            state.samples = [];
        },
        onDragStart() { scale(true); },
        onRelease() { scale(false); },
        onDrag() {
            if (jumpSwipe) sample(this.x);
            setActive(closestIndex(state.snaps, this.x));
        },
        onDragEnd() { if (jumpSwipe) settle(this); },
        onClick() { if (jumpSwipe) goTo(state.index); },
        onThrowUpdate() { setActive(closestIndex(state.snaps, this.x)); },
    })[0];

    const refresh = () => {
        const x = gsap.getProperty(track, 'x');
        measure();
        draggable.applyBounds({ minX: state.minX, maxX: 0 });
        if (state.minX < 0) draggable.enable();
        else draggable.disable();
        const index = pages ? closestIndex(state.snaps, x) : Math.min(state.index, state.snaps.length - 1);
        gsap.set(track, { x: state.snaps[index] });
        draggable.update();
        setActive(index);
    };

    track.addEventListener('focusin', (e) => {
        const card = cards.find(card => card.contains(e.target));
        if (!card) return;
        const i = pages ? stopFor(card) : cards.indexOf(card);
        if (i !== state.index) goTo(i);
    }, { signal: local.signal });

    const observer = new ResizeObserver(refresh);
    observer.observe(viewport);
    pages?.addEventListener('change', refresh, { signal: local.signal });

    setActive(0);
    refresh();

    return {
        goTo,
        get snaps() { return state.snaps; },
        destroy() {
            local.abort();
            observer.disconnect();
            draggable.kill();
            gsap.killTweensOf([track, viewport]);
            gsap.set(track, { clearProps: 'transform' });
            gsap.set(viewport, { clearProps: 'transform,transformOrigin' });
        },
    };
};
