const setupHeader = (header, baunfire) => {
    const burger = header.querySelector('.g-header-burger');
    const toggles = header.querySelectorAll('[data-navigation-control="toggle"]');
    const links = header.querySelectorAll('a[href]');
    const desktopMq = window.matchMedia('(min-width: 992px)');
    const LOGO_RETURN = 150;
    const scroll = { last: 0, threshold: 10, top: 50, nearTop: LOGO_RETURN, direction: '', started: '', away: '' };
    const CLOSE_FALLBACK = 8000;
    const CLOSE_FADE = 700;
    let closeTimer = null;
    let fadeTimer = null;

    const script = () => {
        handleMenu();
        handleScroll();
        handleButtonSpot();
    };

    const isOpen = () => header.dataset.navigationStatus === 'active';

    const setOpen = (open) => {
        clearTimeout(fadeTimer);
        if (!open && isOpen()) {
            header.dataset.navigationClosing = '';
            fadeTimer = setTimeout(() => delete header.dataset.navigationClosing, CLOSE_FADE);
        } else {
            delete header.dataset.navigationClosing;
        }
        header.dataset.navigationStatus = open ? 'active' : 'not-active';
        burger?.setAttribute('aria-expanded', String(open));
        burger?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        (window.__lenis || baunfire.lenis)?.[open ? 'stop' : 'start']();
    };

    const handleMenu = () => {
        toggles.forEach(toggle => toggle.addEventListener('click', () => setOpen(!isOpen())));
        links.forEach(link => link.addEventListener('click', (e) => handleLinkClick(e, link)));
        document.addEventListener('baunfire:enter', closeAfterNavigate);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isOpen()) setOpen(false);
        });

        desktopMq.addEventListener('change', (e) => {
            if (e.matches && isOpen()) setOpen(false);
        });
    };

    const willNavigate = (e, link) => {
        if (!baunfire.Transitions?.ready || typeof barba === 'undefined') return false;
        const href = barba.dom.getHref(link);
        return Boolean(href) && !barba.prevent.checkLink(link, e, href);
    };

    const handleLinkClick = (e, link) => {
        if (!isOpen()) return;
        if (!willNavigate(e, link)) return setOpen(false);

        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => setOpen(false), CLOSE_FALLBACK);
    };

    const closeAfterNavigate = () => {
        clearTimeout(closeTimer);
        if (isOpen()) setOpen(false);
    };

    const handleScroll = () => {
        const setState = (direction, started, away) => {
            if (direction === scroll.direction && started === scroll.started && away === scroll.away) return;
            scroll.direction = direction;
            scroll.started = started;
            scroll.away = away;

            [header, document.body].forEach((el) => {
                el.dataset.scrollingDirection = direction;
                el.dataset.scrollingStarted = started;
                el.dataset.scrollingAway = away;
            });
        };

        const update = () => {
            const y = window.scrollY;
            if (Math.abs(y - scroll.last) < scroll.threshold) return;

            setState(y > scroll.last ? 'down' : 'up', String(y > scroll.top), String(y > scroll.nearTop));
            scroll.last = y;
        };

        scroll.last = window.scrollY;
        setState('up', String(scroll.last > scroll.top), String(scroll.last > scroll.nearTop));
        window.addEventListener('scroll', update, { passive: true });
    };

    const handleButtonSpot = () => {
        const button = header.querySelector('.g-header-button .g-btn');
        const shifted = button?.closest('.g-header-inner > *');
        const root = document.documentElement;
        if (!button || !shifted) return;

        const measure = () => {
            const box = button.getBoundingClientRect();
            const edge = shifted.getBoundingClientRect().right;
            const { m41, m42 } = new DOMMatrix(getComputedStyle(shifted).transform);

            root.style.setProperty('--g-header-button-top', `${box.top - m42}px`);
            root.style.setProperty('--g-header-button-right', `${root.clientWidth - edge + m41}px`);
            root.style.setProperty('--g-header-button-height', `${box.height}px`);
        };

        new ResizeObserver(measure).observe(header);
        measure();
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
