const mod = (n, m) => ((n % m) + m) % m;

export const createLoopSlider = ({ viewport, track, cards, jump, onChange }) => {
    const local = new AbortController();
    const proxy = document.createElement('div');
    const count = cards.length;
    const state = { items: [...cards], setters: [], offsets: [], step: 0, width: 0, base: 0, x: 0, index: 0 };

    const mover = (item) => item.firstElementChild || item;
    const still = () => Boolean(window.__reduceMotion?.matches);

    const makeClone = (card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        clone.dataset.loopClone = '';
        clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        return clone;
    };

    const measureStep = () => {
        const first = cards[0].getBoundingClientRect();
        return cards[1] ? cards[1].getBoundingClientRect().left - first.left : first.width;
    };

    const ensureCopies = (fresh) => {
        const step = measureStep();
        const needed = Math.max(1, Math.ceil((viewport.clientWidth + step * 2) / (step * count)));

        while (state.items.length / count < needed) {
            const clones = cards.map(makeClone);
            track.append(...clones);
            if (!fresh) gsap.set(clones, { clearProps: 'opacity,visibility,transform' });
            state.items.push(...clones);
        }

        state.setters = state.items.map(item => gsap.quickSetter(mover(item), 'x', 'px'));
    };

    const measure = () => {
        gsap.set(state.items.map(mover), { x: 0 });

        const view = viewport.getBoundingClientRect();
        const rects = state.items.map(item => item.getBoundingClientRect());

        state.step = rects[1] ? rects[1].left - rects[0].left : rects[0].width;
        state.offsets = rects.map(rect => rect.left - view.left);
        state.width = state.items.length * state.step;
        state.base = viewport.clientWidth / 2 - state.offsets[0] - rects[0].width / 2;
    };

    const current = () => Math.round((state.base - state.x) / state.step);

    const render = () => {
        const wrap = gsap.utils.wrap(-state.step, state.width - state.step);

        state.items.forEach((item, i) => state.setters[i](wrap(state.offsets[i] + state.x) - state.offsets[i]));

        const index = mod(current(), count);
        if (index === state.index) return;
        state.index = index;
        onChange?.(index);
    };

    const sync = () => {
        state.x = gsap.getProperty(proxy, 'x');
        render();
    };

    const snap = (value) => state.base + Math.round((value - state.base) / state.step) * state.step;

    const draggable = Draggable.create(proxy, {
        type: 'x',
        trigger: track,
        inertia: true,
        dragResistance: 0.05,
        throwResistance: 2000,
        maxDuration: 0.6,
        minDuration: 0.2,
        zIndexBoost: false,
        snap: { x: snap },
        onPress: () => gsap.killTweensOf(proxy),
        onDrag: sync,
        onThrowUpdate: sync,
        onThrowComplete: sync,
    })[0];

    const goToVirtual = (v) => {
        gsap.to(proxy, {
            x: state.base - v * state.step,
            duration: still() ? 0 : jump.duration,
            ease: jump.ease,
            overwrite: true,
            onUpdate: sync,
            onComplete: () => {
                sync();
                draggable.update();
            },
        });
    };

    const goTo = (i) => {
        const v = current();
        let delta = mod(i - mod(v, count), count);
        if (delta > count / 2) delta -= count;
        goToVirtual(v + delta);
    };

    const refresh = () => {
        const v = state.step ? current() : 0;
        ensureCopies(false);
        measure();
        state.x = state.base - v * state.step;
        gsap.set(proxy, { x: state.x });
        draggable.update();
        render();
    };

    track.addEventListener('focusin', (e) => {
        const i = cards.findIndex(card => card.contains(e.target));
        if (i > -1 && i !== state.index) goTo(i);
    }, { signal: local.signal });

    ensureCopies(true);
    measure();
    state.x = state.base;
    gsap.set(proxy, { x: state.x });
    draggable.update();
    render();
    onChange?.(0);

    const observer = new ResizeObserver(refresh);
    observer.observe(viewport);

    return {
        goTo,
        next: () => goToVirtual(current() + 1),
        prev: () => goToVirtual(current() - 1),
        get step() { return state.step; },
        destroy() {
            local.abort();
            observer.disconnect();
            draggable.kill();
            gsap.killTweensOf(proxy);
            state.items.filter(item => item.dataset.loopClone !== undefined).forEach(item => item.remove());
            gsap.set(cards.map(mover), { clearProps: 'transform' });
        },
    };
};
