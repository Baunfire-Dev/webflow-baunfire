import baunfire from '../app/baunfire.js';

export const Transitions = {
    ready: false,

    init() {
        this.panel = document.querySelector('[data-transition-panel]');

        const container = document.querySelector('[data-barba="container"]');

        if (typeof barba === 'undefined' || !container || window.Webflow?.env?.('editor')) {
            this.fontsReady().then(() => this.hidePanel());
            return;
        }

        baunfire.transitions = true;
        history.scrollRestoration = 'manual';
        document.body.setAttribute('data-barba', 'wrapper');

        barba.hooks.beforeEnter((data) => {
            if (!this.ready) return;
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

        document.addEventListener('click', (e) => {
            const a = e.target.closest('a[href]');
            if (!this.ready || !a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.closest('[data-barba-prevent]')) return;

            const url = new URL(a.href, location.href);
            if (url.origin === location.origin) this.updateNavState(url.href);
        });

        window.addEventListener('popstate', () => {
            if (this.ready) this.updateNavState();
        });

        barba.hooks.afterEnter(async (data) => {
            if (!this.ready || baunfire.container === data.next.container) return;
            this.reinitWebflow();
            await baunfire.mount(data.next.container);
            baunfire.lenis?.resize();
            baunfire.lenis?.start();
            ScrollTrigger.refresh();
        });

        const page = {
            sync: true,
            leave: (data) => this.leave(data.current.container),
            enter: (data) => this.enter(data.next.container),
        };

        barba.init({
            timeout: 7000,
            preventRunning: true,
            transitions: [
                { name: 'self', ...page },
                { name: 'default', ...page, once: (data) => this.once(data.next.container) },
            ],
        });
    },

    get reduced() {
        return Boolean(window.__reduceMotion?.matches);
    },

    async once(container) {
        this.resetPage(container);
        await baunfire.mount(container);
        await this.fontsReady();
        this.hidePanel();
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

    resetPage(container) {
        window.scrollTo(0, 0);
        baunfire.lenis?.scrollTo(0, { immediate: true, force: true });
        gsap.set(container, { clearProps: 'position,top,left,right' });
        baunfire.lenis?.resize();
        baunfire.lenis?.start();
    },

    hidePanel() {
        if (this.panel) gsap.set(this.panel, { autoAlpha: 0 });
    },

    fontsReady(max = 1000) {
        const fonts = document.fonts?.ready ?? Promise.resolve();
        return Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, max))]);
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
