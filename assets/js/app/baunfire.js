const baunfire = {
    initialized: false,
    modules: [],
    anim: {
        start: "top 60%"
    },
    lenis: null,
    container: null,
    ctx: null,
    cleanups: [],
    transitions: false,

    async init() {
        if (this.initialized) return;
        this.initialized = true;

        for (const mod of this.modules) {
            if (typeof mod.init !== 'function') continue;
            this.run(() => mod.init(baunfire));
            await yieldToMain();
        }
    },

    async mount(container = getContainer()) {
        this.unmount();
        this.container = container;
        this.ctx = gsap.context(() => {}, container);

        for (const mod of this.modules) {
            if (typeof mod.mount !== 'function') continue;

            let els;

            if (mod.selector) {
                els = container.querySelectorAll(mod.selector);
                if (!els.length) continue;
            }

            this.ctx.add(() => {
                const cleanup = this.run(() => mod.mount(els, baunfire, container));
                if (typeof cleanup === 'function') this.cleanups.push(cleanup);
            });
            await yieldToMain();
        }

        window.ScrollTrigger?.refresh();
        document.dispatchEvent(new CustomEvent('baunfire:ready', { detail: { container } }));
    },

    unmount() {
        this.cleanups.forEach((fn) => this.run(fn));
        this.cleanups = [];
        this.ctx?.revert();
        this.ctx = null;
        this.container = null;
    },

    run(fn) {
        try {
            return fn();
        } catch (err) {
            baunfire.Global?.fancyLog(err, 'error');
            console.error(err);
        }
    },

    addModule(mod) {
        this.modules.push(mod);
    },

    load() {
        console.log('Baunfire loaded');
    },

    smoothScroll() {
        this.lenis = window.__lenis;
    },

    async ready(callback) {
        baunfire.smoothScroll();
        await baunfire.init();
        if (!baunfire.transitions) await baunfire.mount();
        if (typeof callback === 'function') callback(baunfire);
    }
};

const getContainer = () => (
    document.querySelector('[data-barba="container"]')
    || document.querySelector('main')
    || document.body
);

const yieldToMain = () => (
    window.scheduler?.yield
        ? window.scheduler.yield()
        : new Promise(resolve => setTimeout(resolve, 0))
);

window.baunfire = baunfire;

export const defineBlock = (selector, setup) => ({ selector, mount: setup });

export const registerModules = (entries) => {
    entries.forEach((mod) => {
        if (mod) baunfire.addModule(mod);
    });
};

export default baunfire;
