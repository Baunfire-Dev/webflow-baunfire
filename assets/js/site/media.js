import baunfire from '../app/baunfire.js';

const PAUSE_DELAY = 200;
const MARGIN = '10% 0px 10% 0px';

const reduced = () => Boolean(window.__reduceMotion?.matches);
const saveData = () => Boolean(navigator.connection?.saveData);

export const Media = {
    selector: '[data-hover-video]',

    mount(els) {
        const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const controller = new AbortController();
        const { signal } = controller;
        const items = new Map();

        const script = () => {
            els.forEach(video => {
                if (video.dataset.src) handleVideo(video);
            });
        };

        const handleVideo = (video) => {
            const trigger = video.closest('a, button, [data-hover-video-trigger]') || video.parentElement;
            const item = { video, trigger, inView: false, hovering: false, timer: null };

            items.set(video, item);
            observer.observe(video);

            video.addEventListener('playing', () => wanted(item) && setPlaying(item, true), { signal });

            if (!hover) return;

            trigger.addEventListener('pointerenter', () => {
                item.hovering = true;
                play(item);
            }, { signal });

            trigger.addEventListener('pointerleave', () => {
                item.hovering = false;
                stop(item, true);
            }, { signal });
        };

        const wanted = (item) => {
            if (!item.inView || document.hidden || reduced()) return false;
            return hover ? item.hovering : !saveData();
        };

        const setPlaying = (item, on) => {
            item.video.toggleAttribute('data-playing', on);
        };

        const play = (item) => {
            const { video } = item;

            clearTimeout(item.timer);
            if (!wanted(item)) return;
            if (!video.getAttribute('src')) video.src = video.dataset.src;

            video.muted = true;
            video.play().catch(() => {});
        };

        const stop = (item, reset = false) => {
            setPlaying(item, false);
            clearTimeout(item.timer);
            item.timer = setTimeout(() => {
                item.video.pause();
                if (reset) item.video.currentTime = 0;
            }, reset ? PAUSE_DELAY : 0);
        };

        const handleView = (entries) => {
            entries.forEach(({ target, isIntersecting }) => {
                const item = items.get(target);
                if (!item) return;

                item.inView = isIntersecting;
                if (!isIntersecting) item.hovering = false;
                wanted(item) ? play(item) : stop(item);
            });
        };

        const handleVisibility = () => {
            items.forEach(item => (wanted(item) ? play(item) : stop(item)));
        };

        const observer = new IntersectionObserver(handleView, { rootMargin: MARGIN });

        script();
        document.addEventListener('visibilitychange', handleVisibility, { signal });

        return () => {
            controller.abort();
            observer.disconnect();
            items.forEach(item => {
                clearTimeout(item.timer);
                item.video.pause();
            });
        };
    },
};

baunfire.Media = Media;

export default Media;
