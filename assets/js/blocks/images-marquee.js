import { defineBlock } from '../app/baunfire.js';

export default defineBlock('section.images-marquee', (els) => {
    const LOOP = { duration: 30 };
    const DRAG = { sensitivity: 0.01, max: 35, burst: 0.1, settle: 1, resume: 1, ease: 'signature' };

    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleMarquee(self);
        });
    };

    const restSpeed = () => (window.__reduceMotion?.matches ? 0 : 1);

    const handleMarquee = (self) => {
        const wrap = self.querySelector('[data-marquee]');
        const track = wrap?.querySelector('[data-marquee-track]');
        const list = track?.querySelector('[data-marquee-list]');
        if (!list?.children.length) return;

        const setX = gsap.quickSetter(track, 'x', 'px');
        const speed = { value: restSpeed() };
        const state = { width: 0, offset: 0, copies: 0, running: false };

        const fill = (copies) => {
            track.querySelectorAll('[data-marquee-clone]').forEach(clone => clone.remove());

            const clone = list.outerHTML
                .replace('data-marquee-list=""', 'data-marquee-clone="" aria-hidden="true"');

            track.insertAdjacentHTML('beforeend', clone.repeat(copies - 1));
            state.copies = copies;
        };

        const render = () => setX(-state.width - state.offset);

        const measure = () => {
            const width = list.offsetWidth;
            if (!width) return;

            const copies = 2 + Math.ceil(wrap.clientWidth / width);

            if (width !== state.width) {
                state.offset = state.width ? (state.offset / state.width) * width : 0;
                state.width = width;
            }

            if (copies !== state.copies) fill(copies);
            render();
        };

        const tick = (time, delta) => {
            const step = speed.value * (state.width / LOOP.duration) * (delta / 1000);
            state.offset = gsap.utils.wrap(0, state.width, state.offset + step);
            render();
        };

        const start = () => {
            if (state.running) return;
            state.running = true;
            gsap.ticker.add(tick);
            drag.enable();
        };

        const stop = () => {
            if (!state.running) return;
            state.running = false;
            gsap.ticker.remove(tick);
            drag.disable();
        };

        const fling = (observer) => {
            const value = gsap.utils.clamp(-DRAG.max, DRAG.max, observer.velocityX * -DRAG.sensitivity);

            const tl = gsap.timeline({ defaults: { ease: DRAG.ease } }).to(speed, { value, duration: DRAG.burst, overwrite: true });

            if (value >= 0) {
                tl.to(speed, { value: restSpeed(), duration: DRAG.settle });
                return;
            }

            tl.to(speed, { value: 0, duration: DRAG.settle })
                .to(speed, { value: restSpeed(), duration: DRAG.resume });
        };

        const drag = ScrollTrigger.observe({
            target: wrap,
            type: 'pointer,touch',
            debounce: false,
            onChangeX: fling
        });

        drag.disable();
        measure();

        const resize = new ResizeObserver(measure);
        resize.observe(list);
        resize.observe(wrap);

        const view = new IntersectionObserver(([entry]) => {
            entry.isIntersecting ? start() : stop();
        });
        view.observe(wrap);

        const onMotion = () => gsap.to(speed, { value: restSpeed(), duration: DRAG.settle, ease: DRAG.ease, overwrite: true });
        window.__reduceMotion?.addEventListener('change', onMotion);

        cleanups.push(() => {
            stop();
            drag.kill();
            resize.disconnect();
            view.disconnect();
            gsap.killTweensOf(speed);
            window.__reduceMotion?.removeEventListener('change', onMotion);
            track.querySelectorAll('[data-marquee-clone]').forEach(clone => clone.remove());
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
