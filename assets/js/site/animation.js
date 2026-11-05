import baunfire from '../app/baunfire.js';

export const Animation = {
    init() {
        this.handleLogo();
    },

    handleLogo() {
        document.querySelectorAll('[data-hover-logo]').forEach((logo) => {
            const paths = logo.querySelectorAll('path');
            if (!paths.length) return;

            const tl = gsap.timeline({ paused: true })
                .to(paths, { y: '-0.25em', duration: 0.4, ease: 'signature', stagger: -0.025 })
                .to(paths, { y: '0em', duration: 2, ease: 'elastic.out(1, 0.5)', stagger: -0.025 }, '<0.3');

            logo.addEventListener('mouseenter', () => tl.play(0));
        });
    },
};

baunfire.Animation = Animation;

export default Animation;
