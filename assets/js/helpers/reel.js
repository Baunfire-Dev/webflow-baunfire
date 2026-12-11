import { releaseVideo } from './video.js';

const MOTION = { duration: 1, ease: 'signature' };
const CLOSE = { duration: 0.7, ease: 'signature' };
const CLOSE_AT = 0.2;
const MOBILE = '(max-width: 767px)';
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

const BARS_AT = 150;
const hide = (selector) => document.querySelector(selector)?.style.setProperty('display', 'none');
const show = (selector) => document.querySelector(selector)?.style.removeProperty('display');
const bars = {
    timer: null,
    open() {
        clearTimeout(this.timer);
        hide('[data-transition-panel]');
    },
    covered() {
        hide('.g-gradients');
    },
    closing() {
        show('.g-gradients');
    },
    closed() {
        show('.g-gradients');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => show('[data-transition-panel]'), BARS_AT);
    },
};

export const setupReel = (reel, baunfire) => {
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
    const state = { inView: false, busy: false, locked: false, retrying: false, tl: null };
    const radius = getComputedStyle(trigger).borderTopLeftRadius;

    const setStatus = (status) => {
        reel.dataset.reelStatus = status;
    };

    const silence = () => {
        loop.muted = true;
        loop.defaultMuted = true;
        loop.playsInline = true;
        loop.loop = true;
        loop.setAttribute('muted', '');
        loop.setAttribute('playsinline', '');
        loop.setAttribute('loop', '');
    };

    const retry = () => {
        if (state.retrying) return;
        state.retrying = true;
        const again = () => {
            state.retrying = false;
            document.removeEventListener('touchend', again);
            document.removeEventListener('click', again);
            playLoop();
        };
        document.addEventListener('touchend', again, { signal, passive: true });
        document.addEventListener('click', again, { signal });
    };

    const playLoop = () => {
        if (!loop?.dataset.src || reduced() || saveData() || document.hidden || !state.inView || dialog.open) return;
        silence();
        if (!loop.getAttribute('src')) loop.src = loopSource();
        loop.play().catch(retry);
    };

    const loopSource = () => {
        const mobile = loop.dataset.srcMobile;
        return mobile && window.matchMedia(MOBILE).matches ? mobile : loop.dataset.src;
    };

    const pauseLoop = () => {
        if (loop && !loop.paused) loop.pause();
    };

    const lock = (on) => {
        state.locked = on;
        if (on) baunfire.lenis?.stop();
        else baunfire.lenis?.start();
    };

    const warm = () => {
        if (video.getAttribute('src') || !video.dataset.src) return;
        video.preload = 'auto';
        video.src = video.dataset.src;
    };

    const open = () => {
        if (dialog.open || state.busy) return;

        warm();
        if (video.readyState < 2 && poster?.currentSrc) video.poster = poster.currentSrc;
        else video.removeAttribute('poster');
        reel.toggleAttribute('data-reel-looped', Boolean(loop?.currentTime));

        const scrollY = window.scrollY;
        pauseLoop();
        lock(true);
        bars.open();
        dialog.showModal();
        if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);

        const from = box(trigger);
        setStatus('open');
        video.currentTime = 0;
        video.play().catch(() => {});

        if (reduced()) {
            bars.covered();
            return;
        }

        state.busy = true;
        const to = box(frame);

        state.tl = gsap.timeline({
            onComplete: () => {
                gsap.set([video, frame], { clearProps: `${FLIGHT},backgroundColor` });
                state.busy = false;
                bars.covered();
            },
        })
            .set(frame, { backgroundColor: 'transparent' }, 0)
            .fromTo(dialog, { '--reel-dim': 0 }, { '--reel-dim': 1, ...MOTION, clearProps: '--reel-dim' }, 0)
            .fromTo(video, { ...from, borderRadius: radius }, { ...to, ...MOTION }, 0)
            .fromTo(close, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, ...CLOSE, clearProps: 'opacity,transform' }, CLOSE_AT);
    };

    const contained = () => {
        const list = [];
        for (let el = dialog.parentElement; el; el = el.parentElement) {
            if (getComputedStyle(el).contain !== 'none') list.push(el);
        }
        return list;
    };

    const release = () => {
        if (!dialog.hasAttribute('data-closing')) {
            state.uncontained = contained();
            state.uncontained.forEach(el => { el.style.contain = 'none'; });
        }
        dialog.toggleAttribute('data-closing', true);
        if (dialog.open) dialog.close();
        if (state.locked) lock(false);
    };

    const restore = () => {
        state.uncontained?.forEach(el => el.style.removeProperty('contain'));
        state.uncontained = null;
        dialog.removeAttribute('data-closing');
    };

    const finish = () => {
        release();
        restore();
        trigger.style.removeProperty('scale');
        gsap.set([video, frame, dialog, close, trigger, reel], { clearProps: `${FLIGHT},backgroundColor,opacity,visibility,transform` });
        setStatus(loop?.currentTime > 0 ? 'playing' : '');
        reel.removeAttribute('data-reel-looped');
        dialog.style.removeProperty('--reel-dim');
        state.busy = false;
        playLoop();
        bars.closed();
    };

    const landing = () => {
        const to = box(reel);
        const grow = parseFloat(getComputedStyle(reel).getPropertyValue('--reel-scale')) || 1;
        return {
            ...to,
            top: to.top - to.height * (grow - 1) / 2,
            left: to.left - to.width * (grow - 1) / 2,
            width: to.width * grow,
            height: to.height * grow,
        };
    };

    const follow = (from, progress) => {
        const to = landing();
        gsap.set(trigger, {
            top: gsap.utils.interpolate(from.top, to.top, progress),
            left: gsap.utils.interpolate(from.left, to.left, progress),
            width: gsap.utils.interpolate(from.width, to.width, progress),
            height: gsap.utils.interpolate(from.height, to.height, progress),
        });
    };

    const shut = () => {
        if (!dialog.open || state.busy) return;

        video.pause();
        bars.closing();

        if (reduced()) {
            finish();
            return;
        }

        state.busy = true;
        const from = box(video);
        const flight = { progress: 0 };
        const scrollY = window.scrollY;

        release();
        if (window.scrollY !== scrollY) window.scrollTo(0, scrollY);
        gsap.set(reel, { height: reel.offsetHeight });
        gsap.set(video, { autoAlpha: 0 });
        trigger.style.scale = '1';
        gsap.set(trigger, { ...from, zIndex: 151, backgroundColor: 'transparent' });
        setStatus('playing');
        playLoop();

        state.tl = gsap.timeline({ onComplete: finish })
            .set(frame, { backgroundColor: 'transparent' }, 0)
            .to(flight, { progress: 1, ...MOTION, onUpdate: () => follow(from, flight.progress) }, 0)
            .to(dialog, { '--reel-dim': 0, ...MOTION }, 0)
            .to(close, { opacity: 0, scale: 0.5, ...CLOSE }, 0);
    };

    trigger.addEventListener('click', open, { signal });
    trigger.addEventListener('pointerenter', warm, { signal });
    trigger.addEventListener('focus', warm, { signal });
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
        if (dialog.open) dialog.close();
        restore();
        if (state.locked) lock(false);
        bars.closed();
        releaseVideo(loop);
        releaseVideo(video);
    };
};
