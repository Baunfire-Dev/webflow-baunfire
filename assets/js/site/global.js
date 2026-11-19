import baunfire from '../app/baunfire.js';

export const Global = {
    init() {
        this.observePageHeight();
        this.observeFooterHeight();
    },

    mount(els, baunfire, container) {
        this.handleCurrentYear();
        this.handleAnchorLinks(container);
        this.handleBgColors(container);
        return this.observeCollectionLists(container);
    },

    handleCurrentYear() {
        const year = String(new Date().getFullYear());
        document.querySelectorAll('[data-current-year]').forEach((el) => {
            el.textContent = year;
        });
    },

    observeFooterHeight() {
        const footer = document.querySelector('footer.g-footer');
        if (!footer) return;

        new ResizeObserver(() => {
            document.documentElement.style.setProperty('--g-footer-height', `${footer.offsetHeight}px`);
        }).observe(footer);
    },

    observePageHeight() {
        let height = document.body.offsetHeight;
        let refreshed = height;

        const refresh = gsap.delayedCall(0.25, () => {
            if (Math.abs(document.body.offsetHeight - refreshed) >= 1) this.screenSizeChange();
        }).pause();

        ScrollTrigger.addEventListener('refresh', () => {
            refreshed = document.body.offsetHeight;
        });

        new ResizeObserver(() => {
            const next = document.body.offsetHeight;
            if (Math.abs(next - height) < 1) return;
            height = next;
            refresh.restart(true);
        }).observe(document.body);
    },

    handleBgColors(root = document) {
        root.querySelectorAll('[data-bg-color]').forEach((el) => {
            const value = el.dataset.bgColor.trim();
            const color = value && !value.startsWith('#') ? `#${value}` : value;
            if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) el.style.backgroundColor = color;
        });
    },

    handleAnchorLinks(root = document) {
        root.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (e) => {
                const hash = anchor.getAttribute('href');
                if (!hash || hash === '#' || hash === '#0') return;

                const id = decodeURIComponent(hash.slice(1));
                const target = document.getElementById(id);
                if (!target) return;

                e.preventDefault();

                baunfire.lenis?.scrollTo(target, {
                    offset: -100,
                    duration: 0.6,
                    lock: true,
                    force: true,
                });

                history.pushState(null, '', hash);
            });
        });
    },

    observeCollectionLists(root = document) {
        const wraps = root.querySelectorAll(".w-dyn-list");
        if (!wraps.length) return;

        let raf;
        const schedule = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                this.screenSizeChange();
            });
        };

        const mo = new MutationObserver(schedule);
        const ro = new ResizeObserver(schedule);

        wraps.forEach((wrap) => {
            mo.observe(wrap, { childList: true });
            ro.observe(wrap);
        });

        return () => {
            cancelAnimationFrame(raf);
            mo.disconnect();
            ro.disconnect();
        };
    },

    screenSizeChange() {
        if (this._screenSizePending) return;
        this._screenSizePending = true;

        requestAnimationFrame(() => {
            setTimeout(() => {
                this._screenSizePending = false;
                ScrollTrigger.refresh();
                baunfire.lenis?.resize();
            }, 0);
        });
    },

    siteScrolling(enabled = true) {
        if (enabled) {
            document.documentElement.classList.remove('disable-scrolling');
            baunfire.lenis?.start();
        } else {
            document.documentElement.classList.add('disable-scrolling');
            baunfire.lenis?.stop();
        }
    },

    fancyLog(message, type = "info") {
        const styles = {
            info: {
                label: 'ℹ️ INFO:',
                style1: 'color: white; background-color: #2196F3; padding: 2px 6px; border-radius: 4px;',
                style2: 'color: #FFF;'
            },
            warn: {
                label: '⚠️ WARNING:',
                style1: 'color: black; background-color: #FFEB3B; padding: 2px 6px; border-radius: 4px;',
                style2: 'color: #000;'
            },
            error: {
                label: '⛔ ERROR:',
                style1: 'color: white; background-color: #F44336; padding: 2px 6px; border-radius: 4px;',
                style2: 'color: #FFF;'
            }
        };

        const { label, style1, style2 } = styles[type] || styles.info;

        if (typeof message === 'object') {
            console.log(`%c${label}`, style1);
            console.log(message);
        } else {
            console.log(`%c${label} %c ${message}`, style1, style2);
        }
    },
};

baunfire.Global = Global;

export default Global;
