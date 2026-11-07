import baunfire from '../app/baunfire.js';

export const Animation = {
    init() {
        this.handleLogo(document, (logo) => !logo.closest('[data-barba="container"]'));
    },

    mount(els, baunfire, container) {
        this.handleLogo(container);
        return this.handleGlobe(container);
    },

    handleGlobe(root) {
        const globes = [...root.querySelectorAll('[data-globe] svg')];
        if (!globes.length) return;

        const spin = (svg, on) => (on ? svg.unpauseAnimations() : svg.pauseAnimations());
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(({ target, isIntersecting }) => spin(target, isIntersecting && !window.__reduceMotion?.matches));
        });

        globes.forEach((svg) => {
            svg.pauseAnimations();
            observer.observe(svg);
        });

        return () => observer.disconnect();
    },

    handleLogo(root, filter = () => true) {
        [...root.querySelectorAll('[data-hover-logo]')].filter(filter).forEach((logo) => {
            const paths = logo.querySelectorAll('path');
            if (!paths.length) return;

            const tl = gsap.timeline({ paused: true })
                .to(paths, { y: '-0.25em', duration: 0.4, ease: 'signature', stagger: 0.025 })
                .to(paths, { y: '0em', duration: 2, ease: 'elastic.out(1, 0.5)', stagger: 0.025 }, '<0.3');

            logo.addEventListener('mouseenter', () => tl.play(0));
        });
    },
};

baunfire.Animation = Animation;

export default Animation;
