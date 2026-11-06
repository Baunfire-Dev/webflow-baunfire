import baunfire from '../app/baunfire.js';

export const Theme = {
    theme: null,
    bg: null,

    init() {
        this.targets = [document.body, ...document.querySelectorAll('header.g-header')];
    },

    mount() {
        const sections = [...document.querySelectorAll('[data-theme-section]')];
        if (!sections.length) return;

        sections.forEach((section) => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top center',
                end: 'bottom center',
                onToggle: (self) => self.isActive && this.apply(section),
            });
        });

        const middle = window.innerHeight / 2;
        this.apply(sections.find((section) => {
            const r = section.getBoundingClientRect();
            return r.top <= middle && r.bottom >= middle;
        }) || sections[0]);
    },

    preview(container) {
        this.apply(container.querySelector('[data-theme-section]'));
    },

    apply(section) {
        if (!section) return;

        const { themeSection, bgSection } = section.dataset;

        if (themeSection && themeSection !== this.theme) {
            this.theme = themeSection;
            this.targets.forEach((el) => { el.dataset.themeNav = themeSection; });
        }

        if (bgSection && bgSection !== this.bg) {
            this.bg = bgSection;
            this.targets.forEach((el) => { el.dataset.bgNav = bgSection; });
        }
    },
};

baunfire.Theme = Theme;

export default Theme;
