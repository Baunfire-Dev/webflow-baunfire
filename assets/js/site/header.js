import { defineBlock } from '../app/baunfire.js';

export default defineBlock('header.g-header', (els, baunfire) => {
    const header = els[0];
    const burger = header.querySelector('.g-header-burger');
    const toggles = header.querySelectorAll('[data-navigation-control="toggle"]');
    const menuLinks = header.querySelectorAll('.g-header-panel a');
    const desktopMq = window.matchMedia('(min-width: 992px)');
    const scroll = { last: 0, threshold: 10, top: 50 };

    const script = () => {
        handleMenu();
        handleScroll();
        handleLogo();
    };

    const isOpen = () => header.dataset.navigationStatus === 'active';

    const setOpen = (open) => {
        header.dataset.navigationStatus = open ? 'active' : 'not-active';
        burger?.setAttribute('aria-expanded', String(open));
        burger?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        (window.__lenis || baunfire.lenis)?.[open ? 'stop' : 'start']();
    };

    const handleMenu = () => {
        toggles.forEach(toggle => toggle.addEventListener('click', () => setOpen(!isOpen())));
        menuLinks.forEach(link => link.addEventListener('click', () => setOpen(false)));

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isOpen()) setOpen(false);
        });

        desktopMq.addEventListener('change', (e) => {
            if (e.matches && isOpen()) setOpen(false);
        });
    };

    const handleScroll = () => {
        const update = () => {
            const y = window.scrollY;
            if (Math.abs(y - scroll.last) < scroll.threshold) return;

            header.dataset.scrollingDirection = y > scroll.last ? 'down' : 'up';
            header.dataset.scrollingStarted = String(y > scroll.top);
            scroll.last = y;
        };

        window.addEventListener('scroll', update, { passive: true });
        update();
    };

    const handleLogo = () => {
        header.querySelectorAll('[data-hover-logo]').forEach((logo) => {
            const paths = logo.querySelectorAll('path');
            if (!paths.length) return;

            const tl = gsap.timeline({ paused: true })
                .to(paths, { y: '-0.25em', duration: 0.4, ease: 'signature', stagger: -0.025 })
                .to(paths, { y: '0em', duration: 2, ease: 'elastic.out(1, 0.5)', stagger: -0.025 }, '<0.3');

            logo.addEventListener('mouseenter', () => tl.play(0));
        });
    };

    script();
});
