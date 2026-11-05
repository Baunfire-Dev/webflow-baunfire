import { defineBlock } from '../app/baunfire.js';

export default defineBlock('[data-hover-logo]', (els) => {
    const script = () => {
        els.forEach(self => handleLogo(self));
    };

    const handleLogo = (self) => {
        const paths = self.querySelectorAll('path');
        if (!paths.length) return;

        const tl = gsap.timeline({ paused: true })
            .to(paths, { y: '-0.25em', duration: 0.4, ease: 'signature', stagger: -0.025 })
            .to(paths, { y: '0em', duration: 2, ease: 'elastic.out(1, 0.5)', stagger: -0.025 }, '<0.3');

        self.addEventListener('mouseenter', () => tl.play(0));
    };

    script();
});
