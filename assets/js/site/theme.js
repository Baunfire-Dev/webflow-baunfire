import baunfire from '../app/baunfire.js';

export const Theme = {
    theme: null,
    bg: null,
    nav: null,

    init() {
        this.header = document.querySelector('header.g-header');
        this.targets = [document.body, ...(this.header ? [this.header] : [])];
        const start = { dataset: { themeSection: this.header?.dataset.themeNav } };
        this.apply(start);
        this.applyNav(start);
    },

    mount() {
        if (!('themeReady' in document.body.dataset)) {
            requestAnimationFrame(() => requestAnimationFrame(() => {
                document.body.dataset.themeReady = '';
            }));
        }

        const sections = [...document.querySelectorAll('[data-theme-section]')];
        if (!sections.length) return;

        const navLine = () => (this.header ? this.header.querySelector('.g-header-inner')?.offsetHeight || this.header.offsetHeight : 0) / 2;

        sections.forEach((section) => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top center',
                end: 'bottom center',
                onToggle: (self) => self.isActive && this.apply(section),
            });

            if (!this.header) return;

            ScrollTrigger.create({
                trigger: section,
                start: () => `top ${navLine()}`,
                end: () => `bottom ${navLine()}`,
                onToggle: (self) => self.isActive && this.applyNav(section),
            });
        });

        const pick = (line) => sections.find((section) => {
            const r = section.getBoundingClientRect();
            return r.top <= line && r.bottom >= line;
        }) || sections[0];

        this.apply(pick(window.innerHeight / 2));
        this.applyNav(pick(navLine()));
    },

    preview(container) {
        const section = container.querySelector('[data-theme-section]');
        this.apply(section);
        this.applyNav(section);
    },

    apply(section) {
        if (!section) return;

        const { themeSection, bgSection } = section.dataset;

        if (themeSection && themeSection !== this.theme) {
            this.theme = themeSection;
            document.body.dataset.themeNav = themeSection;
        }

        if (bgSection && bgSection !== this.bg) {
            this.bg = bgSection;
            this.targets.forEach((el) => { el.dataset.bgNav = bgSection; });
        }
    },

    applyNav(section) {
        const theme = section?.dataset.themeSection;
        if (!this.header || !theme || theme === this.nav) return;

        this.nav = theme;
        this.header.dataset.themeNav = theme;
    },
};

baunfire.Theme = Theme;

export default Theme;
