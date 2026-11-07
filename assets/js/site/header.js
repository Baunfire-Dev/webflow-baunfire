const setupHeader = (header, baunfire) => {
    const burger = header.querySelector('.g-header-burger');
    const toggles = header.querySelectorAll('[data-navigation-control="toggle"]');
    const menuLinks = header.querySelectorAll('.g-header-panel a');
    const desktopMq = window.matchMedia('(min-width: 992px)');
    const scroll = { last: 0, threshold: 10, top: 50, direction: '', started: '' };

    const script = () => {
        handleMenu();
        handleScroll();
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
        const setState = (direction, started) => {
            if (direction === scroll.direction && started === scroll.started) return;
            scroll.direction = direction;
            scroll.started = started;

            [header, document.body].forEach((el) => {
                el.dataset.scrollingDirection = direction;
                el.dataset.scrollingStarted = started;
            });
        };

        const update = () => {
            const y = window.scrollY;
            if (Math.abs(y - scroll.last) < scroll.threshold) return;

            setState(y > scroll.last ? 'down' : 'up', String(y > scroll.top));
            scroll.last = y;
        };

        scroll.last = window.scrollY;
        setState('up', String(scroll.last > scroll.top));
        window.addEventListener('scroll', update, { passive: true });
    };

    script();
};

export const Header = {
    init(baunfire) {
        const header = document.querySelector('header.g-header');
        if (header) setupHeader(header, baunfire);
    },
};

export default Header;
