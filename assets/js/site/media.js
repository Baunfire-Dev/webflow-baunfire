import baunfire from '../app/baunfire.js';

const MARGIN = '10% 0px 10% 0px';
const FADE = 200;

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
                if (video.dataset.hoverVideo) handleVideo(video);
            });
        };

        const handleVideo = (video) => {
            const trigger = video.closest('[data-hover-video-trigger]') || video.parentElement;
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
                stop(item, FADE);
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
            if (!video.paused) return setPlaying(item, true);
            if (!video.getAttribute('src')) video.src = video.dataset.hoverVideo;

            video.muted = true;
            video.loop = true;
            video.play().catch(() => {});
        };

        const stop = (item, delay = 0) => {
            setPlaying(item, false);
            clearTimeout(item.timer);
            item.timer = setTimeout(() => {
                item.video.pause();
                if (delay) item.video.currentTime = 0;
            }, delay);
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
