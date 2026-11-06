import { defineBlock } from '../app/baunfire.js';

export default defineBlock('[data-reel]', (els, baunfire) => {
    const MOTION = { duration: 1, ease: 'signature' };
    const CLOSE = { duration: 0.7, ease: 'signature' };
    const FLIGHT = 'position,top,left,width,height,maxWidth,zIndex,borderRadius';

    const loaded = document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

    const reduced = () => Boolean(window.__reduceMotion?.matches);
    const saveData = () => Boolean(navigator.connection?.saveData);
    const box = (el) => {
        const { top, left, width, height } = el.getBoundingClientRect();
        return { position: 'fixed', top, left, width, height, maxWidth: 'none', zIndex: 1 };
    };

    const setup = (reel) => {
        const trigger = reel.querySelector('.reel-trigger');
        const poster = trigger?.querySelector('img');
        const loop = trigger?.querySelector('video');
        const dialog = reel.querySelector('dialog');
        const inner = dialog?.querySelector('.reel-dialog-inner');
        const frame = dialog?.querySelector('.reel-frame');
        const video = frame?.querySelector('video');
        const close = dialog?.querySelector('.reel-close');

        if (!trigger || !dialog || !frame || !video) return () => {};

        const controller = new AbortController();
        const { signal } = controller;
        const state = { inView: false, busy: false, locked: false, tl: null };
        const radius = getComputedStyle(trigger).borderTopLeftRadius;

        const setStatus = (status) => {
            reel.dataset.reelStatus = status;
        };

        const playLoop = () => {
            if (!loop?.dataset.src || reduced() || saveData() || document.hidden || !state.inView || dialog.open) return;
            if (!loop.getAttribute('src')) loop.src = loop.dataset.src;
            loop.muted = true;
            loop.play().catch(() => {});
        };

        const pauseLoop = () => {
            if (loop && !loop.paused) loop.pause();
        };

        const lock = (on) => {
            state.locked = on;
            if (on) baunfire.lenis?.stop();
            else baunfire.lenis?.start();
        };

        const open = () => {
            if (dialog.open || state.busy) return;

            if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
            if (poster?.currentSrc) video.poster = poster.currentSrc;

            const from = box(trigger);
            pauseLoop();
            lock(true);
            dialog.showModal();
            setStatus('open');
            video.play().catch(() => {});

            if (reduced()) return;

            state.busy = true;
            const to = box(frame);

            state.tl = gsap.timeline({
                onComplete: () => {
                    gsap.set([video, frame], { clearProps: `${FLIGHT},backgroundColor` });
                    state.busy = false;
                },
            })
                .set(frame, { backgroundColor: 'transparent' }, 0)
                .fromTo(dialog, { backgroundColor: 'rgba(0, 0, 0, 0)' }, { backgroundColor: 'rgba(0, 0, 0, 1)', ...MOTION, clearProps: 'backgroundColor' }, 0)
                .fromTo(video, { ...from, borderRadius: radius }, { ...to, ...MOTION }, 0)
                .fromTo(close, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, ...CLOSE, clearProps: 'opacity,transform' }, 0.3);
        };

        const finish = () => {
            dialog.close();
            gsap.set([video, frame, dialog, close], { clearProps: `${FLIGHT},backgroundColor,opacity,visibility,transform` });
            setStatus(loop?.currentTime > 0 ? 'playing' : '');
            lock(false);
            state.busy = false;
            playLoop();
        };

        const shut = () => {
            if (!dialog.open || state.busy) return;

            video.pause();

            if (reduced()) {
                finish();
                return;
            }

            state.busy = true;
            const from = box(video);
            const to = box(trigger);

            state.tl = gsap.timeline({ onComplete: finish })
                .set(frame, { backgroundColor: 'transparent' }, 0)
                .fromTo(video, { ...from, borderRadius: radius }, { ...to, ...MOTION }, 0)
                .to(dialog, { backgroundColor: 'rgba(0, 0, 0, 0)', ...MOTION }, 0)
                .to(close, { opacity: 0, scale: 0.5, ...CLOSE }, 0);
        };

        trigger.addEventListener('click', open, { signal });
        close?.addEventListener('click', shut, { signal });
        dialog.addEventListener('cancel', (e) => {
            e.preventDefault();
            shut();
        }, { signal });
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog || e.target === inner) shut();
        }, { signal });

        loop?.addEventListener('playing', () => {
            if (!dialog.open) setStatus('playing');
        }, { signal });

        document.addEventListener('visibilitychange', () => (document.hidden ? pauseLoop() : playLoop()), { signal });

        const observer = new IntersectionObserver(([entry]) => {
            state.inView = entry.isIntersecting;
            if (state.inView) playLoop();
            else pauseLoop();
        });

        loaded.then(() => {
            if (!signal.aborted) observer.observe(trigger);
        });

        return () => {
            controller.abort();
            observer.disconnect();
            state.tl?.kill();
            pauseLoop();
            video.pause();
            if (dialog.open) dialog.close();
            if (state.locked) lock(false);
        };
    };

    const cleanups = [...els].map(setup);

    return () => cleanups.forEach((cleanup) => cleanup());
});
