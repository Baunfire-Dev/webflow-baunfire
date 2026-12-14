import baunfire from '../app/baunfire.js';

const ANCHOR_SCROLL = { offset: -100, ease: 'signature', min: 1, max: 1.6, speed: 5000 };

const STRAY_TEXT = /[\u2028\u2029\u200d]/;
const LINE_SEPARATORS = /[\u2028\u2029]/g;
const EMOJI = /\p{Extended_Pictographic}/u;

const dropJoiners = (text) => {
    const chars = Array.from(text);
    return chars.filter((char, i) => char !== '\u200d' || (EMOJI.test(chars[i - 1] || '') && EMOJI.test(chars[i + 1] || ''))).join('');
};

const autoSized = new Set();

const sizedByContent = (images) => {
    const before = images.map((img) => img.getClientRects().length ? [img.offsetWidth, img.offsetHeight] : null);
    images.forEach((img) => { img.style.containIntrinsicSize = '301px 151px'; });
    const result = images.filter((img, i) => !before[i] || img.offsetWidth !== before[i][0] || img.offsetHeight !== before[i][1]);
    images.forEach((img) => { img.style.containIntrinsicSize = ''; });
    return result;
};

const dropAutoSize = (img) => {
    img.sizes = img.getAttribute('sizes').replace(/^auto,\s*/, '');
    autoSized.delete(img);
};

const isIosSafari = () => {
    const ua = navigator.userAgent;
    const ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|YaBrowser|FBAN|FBAV|Instagram|Line\//.test(ua);
};

export const Global = {
    init() {
        this.addBarTint();
        this.observePageHeight();
        this.observeFooterHeight();
        this.observeImageSizes();
    },

    addBarTint() {
        if (!isIosSafari() || document.querySelector('.g-bar-tint')) return;
        ['g-bar-tint', 'g-bar-tint is-top'].forEach((className) => {
            const tint = document.createElement('div');
            tint.className = className;
            tint.setAttribute('aria-hidden', 'true');
            document.body.append(tint);
        });
    },

    mount(els, baunfire, container) {
        this.handleStrayText(container);
        this.handleCurrentYear();
        this.handleImageSizes(container);
        this.handleAnchorLinks(container);
        return this.observeCollectionLists(container);
    },

    handleStrayText(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => (STRAY_TEXT.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
        });
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);

        nodes.forEach((node) => {
            node.nodeValue = dropJoiners(node.nodeValue.replace(LINE_SEPARATORS, ' '));
            const parent = node.parentElement;
            const emptyInline = parent && parent !== root && !parent.children.length && !parent.textContent.trim() && /^(EM|STRONG|SPAN|I|B)$/.test(parent.tagName);
            if (emptyInline) parent.remove();
        });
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

    handleImageSizes(root = document) {
        root.querySelectorAll('img[loading="lazy"][srcset][sizes]').forEach((img) => {
            const sizes = img.getAttribute('sizes');
            if (sizes.startsWith('auto')) return;
            img.sizes = `auto, ${sizes}`;
            autoSized.add(img);
        });
        sizedByContent([...autoSized].filter((img) => root.contains(img))).forEach(dropAutoSize);
    },

    observeImageSizes() {
        let frame;
        window.addEventListener('resize', () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                autoSized.forEach((img) => { if (!img.isConnected) autoSized.delete(img); });
                sizedByContent([...autoSized]).forEach(dropAutoSize);
            });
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
                window.jQuery?.(document).off('click.wf-scroll');

                const { ease, min, max, speed } = ANCHOR_SCROLL;
                const center = anchor.closest('[data-anchor-align]')?.dataset.anchorAlign === 'center';
                const offset = center
                    ? -Math.max(-ANCHOR_SCROLL.offset, (window.innerHeight - target.offsetHeight) / 2)
                    : ANCHOR_SCROLL.offset;
                const distance = Math.abs(target.getBoundingClientRect().top + offset);

                baunfire.lenis?.scrollTo(target, {
                    offset,
                    duration: gsap.utils.clamp(min, max, min + distance / speed),
                    easing: gsap.parseEase(ease),
                    lock: true,
                    force: true,
                });

                history.replaceState(history.state, '', hash);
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
