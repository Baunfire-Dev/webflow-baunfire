import { defineBlock } from '../app/baunfire.js';
import { fadeUnderHero, introUnderHero } from '../helpers/under-hero.js';

export default defineBlock('section.content-feature', (els) => {
    const LOTTIE = { src: 'https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie_light.min.js', play: 0.25 };
    const SIZES = '(min-width: 992px) 44vw, min(100vw, 40rem)';
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            fadeUnderHero(self, '.cf-head');
            introUnderHero(self, '.cf-item');
            handleImages(self);
            handleLotties(self);
        });
    };

    const handleImages = (self) => {
        if (self.dataset.themeSection !== 'light') return;
        self.querySelectorAll('.cf-image[srcset]').forEach(img => { img.sizes = SIZES; });
    };

    const handleLotties = (self) => {
        const targets = [...self.querySelectorAll('[data-lottie-src]')]
            .filter(el => el.dataset.lottieSrc?.trim() && getComputedStyle(el).display !== 'none');
        if (!targets.length) return;

        let active = true;
        cleanups.push(() => {
            active = false;
        });

        loadLottie()
            .then(lottie => {
                if (active) targets.forEach(el => handleLottie(el, lottie));
            })
            .catch(() => {});
    };

    const loadLottie = () => {
        if (window.lottie) return Promise.resolve(window.lottie);

        window.__lottieLoader ||= new Promise((resolve, reject) => {
            const tag = Object.assign(document.createElement('script'), { src: LOTTIE.src, async: true });
            tag.addEventListener('load', () => resolve(window.lottie));
            tag.addEventListener('error', () => {
                window.__lottieLoader = null;
                tag.remove();
                reject(new Error('lottie'));
            });
            document.head.append(tag);
        });

        return window.__lottieLoader;
    };

    const handleLottie = (el, lottie) => {
        const still = window.__reduceMotion?.matches;
        const anim = lottie.loadAnimation({
            container: el,
            renderer: 'svg',
            loop: !still,
            autoplay: false,
            path: el.dataset.lottieSrc.trim(),
            rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
        });
        const state = { ready: false, inView: false, playing: false };

        const play = () => {
            if (!state.ready || state.playing) return;
            state.playing = true;
            anim.goToAndPlay(0, true);
        };

        const pause = () => {
            state.playing = false;
            if (state.ready) anim.pause();
        };

        const update = () => {
            if (state.inView && !document.hidden) play();
            else pause();
        };

        anim.addEventListener('DOMLoaded', () => {
            state.ready = true;
            if (still) return anim.goToAndStop(anim.totalFrames - 1, true);
            update();
        });

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio >= LOTTIE.play) state.inView = true;
            else if (!entry.isIntersecting) state.inView = false;
            else return;
            update();
        }, { threshold: [0, LOTTIE.play] });

        const onVisibility = () => {
            if (document.hidden) return pause();
            if (state.ready && state.inView) {
                state.playing = true;
                anim.play();
            }
        };

        if (!still) {
            observer.observe(el);
            document.addEventListener('visibilitychange', onVisibility);
        }

        cleanups.push(() => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            anim.destroy();
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
