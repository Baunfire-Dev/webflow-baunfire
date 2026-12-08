import baunfire from '../app/baunfire.js';
import { fontsReady } from '../helpers/fonts.js';

const LOCK_TIMEOUT = 10000;
const SCROLL_KEY = 'baunfire:scroll';
const RESTORE_ON = ['back_forward'];
const ANCHOR_OFFSET = -50;
const HASH_HOLD = { quiet: 250, max: 1500 };
const FULL_LOAD = [/^\/careers\/[^/]+/];

export const Transitions = {
    ready: false,
    busy: false,
    stale: false,
    lockTimer: null,
    shown: '',
    pendingHash: '',
    holding: false,
    holdTimer: null,
    holdEnd: 0,

    init() {
        this.panel = document.querySelector('[data-transition-panel]');

        const container = document.querySelector('[data-barba="container"]');

        if (typeof barba === 'undefined' || !container || window.Webflow?.env?.('editor')) {
            fontsReady().then(() => this.hidePanel());
            return;
        }

        baunfire.transitions = true;
        history.scrollRestoration = 'manual';
        ScrollTrigger.clearScrollMemory('manual');
        window.addEventListener('pagehide', () => this.saveScroll());
        document.body.setAttribute('data-barba', 'wrapper');

        barba.hooks.beforeEnter((data) => {
            if (!this.ready) return;
            document.dispatchEvent(new CustomEvent('baunfire:enter'));
            gsap.set(data.next.container, { position: 'fixed', top: 0, left: 0, right: 0 });
            baunfire.lenis?.stop();
            baunfire.Theme?.preview(data.next.container);
            this.syncWebflowState(data.next);
        });

        barba.hooks.afterLeave(() => {
            if (this.ready) baunfire.unmount();
        });

        barba.hooks.before((data) => {
            if (this.ready) this.updateNavState(data.next.url.href);
        });

        document.addEventListener('click', (e) => this.handleClick(e), true);
        ['wheel', 'touchmove'].forEach((type) => window.addEventListener(type, (e) => this.blockInput(e), { capture: true, passive: false }));
        window.addEventListener('popstate', (e) => this.handlePopState(e));

        barba.hooks.afterEnter(async (data) => {
            if (!this.ready) return;

            if (baunfire.container !== data.next.container) {
                this.restoreHash();
                this.reinitWebflow();
                this.jumpToHash();
                await baunfire.mount(data.next.container);
                baunfire.lenis?.resize();
                baunfire.lenis?.start();
                this.jumpToHash();
            }

            this.unlock();
        });

        const page = {
            sync: true,
            leave: (data) => this.leave(data.current.container),
            enter: (data) => this.enter(data.next.container),
        };

        barba.init({
            timeout: 7000,
            preventRunning: true,
            prevent: ({ href }) => this.isAnchor(href) || this.needsFullLoad(href),
            transitions: [
                { name: 'self', ...page },
                { name: 'default', ...page, once: (data) => this.once(data.next.container) },
            ],
        });
    },

    handleClick(e) {
        const link = e.target.closest?.('a[href]');
        if (!this.ready || !link) return;

        const href = barba.dom.getHref(link);
        if (this.scrollToAnchor(link, href, e)) return;
        if (!href || barba.prevent.checkLink(link, e, href)) return;

        if (this.busy) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }

        this.pendingHash = new URL(href, location.href).hash;
        this.holding = this.pendingHash.length > 1;
        this.lock();
        this.updateNavState(href);
    },

    handlePopState(e) {
        if (!this.ready) return;

        if (this.needsFullLoad(location.href)) {
            e.stopImmediatePropagation();
            location.reload();
            return;
        }

        if (this.busy || this.path() === this.shown) {
            e.stopImmediatePropagation();
            this.stale = this.stale || this.busy;
            return;
        }

        this.pendingHash = '';
        this.lock();
        this.updateNavState();
    },

    scrollToAnchor(link, href, e) {
        if (!href || link.getAttribute('href').startsWith('#') || !this.isAnchor(href)) return false;

        const target = this.hashTarget(href);
        if (!target) return false;

        e.preventDefault();
        baunfire.lenis?.scrollTo(target, { offset: ANCHOR_OFFSET, duration: 0.6, lock: true, force: true });
        history.replaceState(history.state, '', href);

        return true;
    },

    restoreHash() {
        const hash = this.pendingHash;
        this.pendingHash = '';
        if (!hash || hash === '#' || location.hash) return;

        history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
    },

    hashTarget(href = location.href) {
        const { hash } = new URL(href, location.href);
        if (!hash || hash === '#') return null;

        try {
            return document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
            return null;
        }
    },

    jumpToHash() {
        const target = this.hashTarget();
        if (!target) return false;

        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + ANCHOR_OFFSET);
        window.scrollTo(0, top);
        baunfire.lenis?.scrollTo(top, { immediate: true, force: true });

        return true;
    },

    needsFullLoad(href) {
        if (!href) return false;
        const path = new URL(href, location.href).pathname;
        return FULL_LOAD.some(pattern => pattern.test(path));
    },

    isAnchor(href) {
        return Boolean(href) && Boolean(new URL(href, location.href).hash) && this.path(href) === this.path();
    },

    lock() {
        this.busy = true;
        clearTimeout(this.lockTimer);
        this.lockTimer = setTimeout(() => this.unlock(), LOCK_TIMEOUT);
    },

    unlock() {
        clearTimeout(this.lockTimer);
        this.busy = false;
        this.shown = this.path();
        if (this.holding) this.releaseHold();

        if (!this.stale) return;
        this.stale = false;
        barba.force(location.href);
    },

    blockInput(e) {
        if (!this.holding) return;
        if (e.cancelable) e.preventDefault();
        e.stopImmediatePropagation();
        if (this.holdEnd) this.queueRelease();
    },

    releaseHold() {
        this.holdEnd = performance.now() + HASH_HOLD.max;
        this.queueRelease();
    },

    queueRelease() {
        clearTimeout(this.holdTimer);
        const wait = Math.min(HASH_HOLD.quiet, Math.max(0, this.holdEnd - performance.now()));
        this.holdTimer = setTimeout(() => {
            this.holding = false;
            this.holdEnd = 0;
        }, wait);
    },

    path(href = location.href) {
        const url = new URL(href, location.href);
        return url.pathname + url.search;
    },

    get reduced() {
        return Boolean(window.__reduceMotion?.matches);
    },

    async once(container) {
        this.resetPage(container);
        const toHash = !this.restoreScroll();
        if (toHash) this.jumpToHash();
        await baunfire.mount(container);
        await fontsReady();
        if (toHash) this.jumpToHash();
        this.hidePanel();
        this.shown = this.path();
        this.ready = true;
    },

    leave(current) {
        if (this.reduced) {
            gsap.set(current, { autoAlpha: 0 });
            return;
        }

        return gsap.to(current, {
            autoAlpha: 0,
            ease: 'neutral',
            duration: 0.4,
            onComplete: () => current.remove(),
        });
    },

    enter(next) {
        const tl = gsap.timeline();

        if (this.reduced) {
            tl.set(next, { autoAlpha: 1 });
            this.resetPage(next);
            return;
        }

        tl.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'neutral', duration: 0.5 }, 0.5);
        tl.call(() => this.resetPage(next), null, 0.4);

        return new Promise((resolve) => tl.call(resolve, null, 0.4));
    },

    saveScroll() {
        try {
            sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ path: this.path(), y: window.scrollY }));
        } catch (e) {}
    },

    savedScroll() {
        const nav = performance.getEntriesByType?.('navigation')[0];
        if (!nav || !RESTORE_ON.includes(nav.type)) return 0;

        try {
            const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY));
            return saved?.path === this.path() ? Number(saved.y) || 0 : 0;
        } catch (e) {
            return 0;
        }
    },

    restoreScroll() {
        const y = this.savedScroll();
        if (!y) return false;

        const top = Math.min(y, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo(0, top);
        baunfire.lenis?.scrollTo(top, { immediate: true, force: true });

        return true;
    },

    resetPage(container) {
        window.scrollTo(0, 0);
        baunfire.lenis?.scrollTo(0, { immediate: true, force: true });
        gsap.set(container, { clearProps: 'position,top,left,right' });
        baunfire.lenis?.resize();
        baunfire.lenis?.start();
    },

    hidePanel() {
        if (this.panel) gsap.set(this.panel, { opacity: 0 });
    },

    syncWebflowState(next) {
        const dom = new DOMParser().parseFromString(next.html, 'text/html');

        const wfPage = dom.documentElement.getAttribute('data-wf-page');
        if (wfPage) document.documentElement.setAttribute('data-wf-page', wfPage);

        const title = dom.querySelector('title');
        if (title) document.title = title.textContent;
    },

    reinitWebflow() {
        const wf = window.Webflow;
        if (!wf) return;

        wf.destroy();
        wf.ready();
        wf.require?.('ix2')?.init?.();
    },

    updateNavState(href = location.href) {
        const here = new URL(href, location.href).pathname.replace(/\/$/, '') || '/';
        const container = document.querySelector('[data-barba="container"]');

        document.querySelectorAll('a[href]').forEach((a) => {
            if (container?.contains(a)) return;

            let path;
            try {
                const url = new URL(a.href, location.href);
                if (url.origin !== location.origin) return;
                path = url.pathname.replace(/\/$/, '') || '/';
            } catch {
                return;
            }

            const current = path === here;
            a.classList.toggle('w--current', current);
            if (current) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
    },
};

baunfire.Transitions = Transitions;

export default Transitions;
