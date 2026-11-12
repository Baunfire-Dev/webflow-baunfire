const closestIndex = (snaps, x) => snaps.reduce((best, snap, i) => (Math.abs(snap - x) < Math.abs(snaps[best] - x) ? i : best), 0);

export const createCardSlider = ({ viewport, track, cards, bound = viewport.parentElement, jump, zoom, onChange, overrun = false }) => {
    const local = new AbortController();
    const state = { snaps: [], minX: 0, index: 0 };

    const measure = () => {
        const end = Math.min(0, bound.clientWidth - track.offsetWidth);
        state.minX = overrun && end < 0 ? -cards.at(-1).offsetLeft : end;
        state.snaps = cards.map(card => Math.max(state.minX, -card.offsetLeft));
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

    measure();

    const draggable = Draggable.create(track, {
        type: 'x',
        inertia: true,
        bounds: { minX: state.minX, maxX: 0 },
        edgeResistance: 0.75,
        dragResistance: 0.05,
        throwResistance: 2000,
        maxDuration: 0.6,
        minDuration: 0.2,
        zIndexBoost: false,
        snap: { x: value => state.snaps[closestIndex(state.snaps, value)] },
        onDragStart() { scale(true); },
        onRelease() { scale(false); },
        onDrag() { setActive(closestIndex(state.snaps, this.x)); },
        onThrowUpdate() { setActive(closestIndex(state.snaps, this.x)); },
    })[0];

    const goTo = (i) => {
        setActive(i);
        draggable.tween?.kill();
        gsap.to(track, {
            x: state.snaps[i],
            duration: window.__reduceMotion?.matches ? 0 : jump.duration,
            ease: jump.ease,
            overwrite: true,
            onUpdate: () => draggable.update(),
        });
    };

    const refresh = () => {
        measure();
        draggable.applyBounds({ minX: state.minX, maxX: 0 });
        if (state.minX < 0) draggable.enable();
        else draggable.disable();
        gsap.set(track, { x: state.snaps[state.index] });
        draggable.update();
        setActive(state.index);
    };

    track.addEventListener('focusin', (e) => {
        const i = cards.findIndex(card => card.contains(e.target));
        if (i > -1 && i !== state.index) goTo(i);
    }, { signal: local.signal });

    const observer = new ResizeObserver(refresh);
    observer.observe(viewport);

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
